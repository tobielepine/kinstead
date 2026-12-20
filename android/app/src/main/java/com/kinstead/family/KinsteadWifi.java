package com.kinstead.family;

import android.content.Context;
import android.net.wifi.WifiManager;
import android.webkit.JavascriptInterface;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.HttpURLConnection;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Enumeration;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

public class KinsteadWifi {
    private static final int HTTP_PORT = 41730;
    private static final int BEACON_PORT = 41731;
    private final Context context;
    private ServerSocket server;
    private DatagramSocket beacon;
    private Thread hostThread;
    private Thread beaconThread;
    private volatile boolean hosting;
    private volatile String hostState = "";
    private volatile String joinedHost = "";
    private String playerJson = "{}";
    private String pendingJoin = "";
    private String pendingAction = "";

    public KinsteadWifi(Context context) {
        this.context = context.getApplicationContext();
    }

    @JavascriptInterface
    public String localAddress() {
        try {
            Enumeration<NetworkInterface> interfaces = NetworkInterface.getNetworkInterfaces();
            while (interfaces.hasMoreElements()) {
                Enumeration<InetAddress> addresses = interfaces.nextElement().getInetAddresses();
                while (addresses.hasMoreElements()) {
                    InetAddress address = addresses.nextElement();
                    if (address instanceof Inet4Address && !address.isLoopbackAddress() && isPrivate(address.getHostAddress())) {
                        return address.getHostAddress();
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return "";
    }

    @JavascriptInterface
    public String startHost(String player) {
        stop();
        if (localAddress().isEmpty()) return fail("Join only works on the same private Wi-Fi.");
        playerJson = player;
        try {
            server = new ServerSocket(HTTP_PORT);
            hosting = true;
            hostThread = new Thread(this::serve, "kinstead-host");
            hostThread.start();
            beaconThread = new Thread(this::broadcast, "kinstead-beacon");
            beaconThread.start();
            return okHost();
        } catch (Exception error) {
            stop();
            return fail("Could not host on this Wi-Fi.");
        }
    }

    @JavascriptInterface
    public String scan() {
        JSONArray found = new JSONArray();
        DatagramSocket socket = null;
        WifiManager.MulticastLock lock = null;
        try {
            WifiManager wifi = (WifiManager) context.getSystemService(Context.WIFI_SERVICE);
            if (wifi != null) {
                lock = wifi.createMulticastLock("kinstead");
                lock.setReferenceCounted(false);
                lock.acquire();
            }
            socket = new DatagramSocket(BEACON_PORT);
            socket.setSoTimeout(700);
            socket.setBroadcast(true);
            long end = System.currentTimeMillis() + 1200;
            byte[] buffer = new byte[512];
            while (System.currentTimeMillis() < end) {
                try {
                    DatagramPacket packet = new DatagramPacket(buffer, buffer.length);
                    socket.receive(packet);
                    String host = packet.getAddress().getHostAddress();
                    if (!isPrivate(host)) continue;
                    String text = new String(packet.getData(), 0, packet.getLength(), StandardCharsets.UTF_8);
                    JSONObject beaconJson = new JSONObject(text);
                    if (!"kinstead".equals(beaconJson.optString("game"))) continue;
                    beaconJson.put("host", host);
                    found.put(beaconJson);
                } catch (Exception ignored) {
                }
            }
        } catch (Exception ignored) {
        } finally {
            if (socket != null) socket.close();
            if (lock != null && lock.isHeld()) lock.release();
        }
        return found.toString();
    }

    @JavascriptInterface
    public String join(String host, String player) {
        if (!isPrivate(host) || localAddress().isEmpty()) return fail("Join only works on the same private Wi-Fi.");
        try {
            JSONObject body = new JSONObject(player);
            String response = post("http://" + host + ":" + HTTP_PORT + "/join", body.toString());
            joinedHost = host;
            return response;
        } catch (Exception error) {
            return fail("Could not join that game on this Wi-Fi.");
        }
    }

    @JavascriptInterface
    public void pushState(String state) {
        hostState = state;
        if (!joinedHost.isEmpty()) {
            try {
                post("http://" + joinedHost + ":" + HTTP_PORT + "/state", state);
            } catch (Exception ignored) {
            }
        }
    }

    @JavascriptInterface
    public String sendAction(String action) {
        if (joinedHost.isEmpty()) return fail("Join a host before sending an action.");
        try {
            return post("http://" + joinedHost + ":" + HTTP_PORT + "/action", action);
        } catch (Exception error) {
            return fail("Could not send that action to the host.");
        }
    }

    @JavascriptInterface
    public String takeAction() {
        String action = pendingAction;
        pendingAction = "";
        return action == null ? "" : action;
    }

    @JavascriptInterface
    public String takeJoin() {
        String join = pendingJoin;
        pendingJoin = "";
        return join == null ? "" : join;
    }

    @JavascriptInterface
    public String pullState() {
        try {
            if (hosting) return hostState;
            if (!joinedHost.isEmpty()) return get("http://" + joinedHost + ":" + HTTP_PORT + "/state");
        } catch (Exception ignored) {
        }
        return "";
    }

    @JavascriptInterface
    public void stop() {
        hosting = false;
        joinedHost = "";
        try { if (server != null) server.close(); } catch (Exception ignored) {}
        try { if (beacon != null) beacon.close(); } catch (Exception ignored) {}
        server = null;
        beacon = null;
    }

    private void serve() {
        while (hosting && server != null) {
            try {
                Socket socket = server.accept();
                String remote = socket.getInetAddress().getHostAddress();
                if (!isPrivate(remote)) {
                    socket.close();
                    continue;
                }
                handle(socket);
            } catch (Exception ignored) {
            }
        }
    }

    private void handle(Socket socket) throws Exception {
        BufferedReader reader = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
        String request = reader.readLine();
        if (request == null) {
            socket.close();
            return;
        }
        int length = 0;
        String line;
        while ((line = reader.readLine()) != null && !line.isEmpty()) {
            if (line.toLowerCase().startsWith("content-length:")) length = Integer.parseInt(line.substring(15).trim());
        }
        char[] bodyChars = new char[Math.max(0, length)];
        int read = 0;
        while (read < length) {
            int n = reader.read(bodyChars, read, length - read);
            if (n < 0) break;
            read += n;
        }
        String body = new String(bodyChars, 0, read);
        String path = request.split(" ")[1];
        String response;
        if (path.startsWith("/join")) {
            pendingJoin = body;
            response = "{\"ok\":true,\"host\":true}";
        } else if (path.startsWith("/state") && request.startsWith("POST")) {
            hostState = body;
            response = "{\"ok\":true}";
        } else if (path.startsWith("/action") && request.startsWith("POST")) {
            pendingAction = body;
            response = "{\"ok\":true}";
        } else {
            response = hostState == null || hostState.isEmpty() ? "{\"ok\":false}" : hostState;
        }
        byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
        OutputStream out = socket.getOutputStream();
        String header = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: " + bytes.length + "\r\nConnection: close\r\n\r\n";
        out.write(header.getBytes(StandardCharsets.UTF_8));
        out.write(bytes);
        out.flush();
        socket.close();
    }

    private void broadcast() {
        try {
            beacon = new DatagramSocket();
            beacon.setBroadcast(true);
            while (hosting) {
                JSONObject payload = new JSONObject(playerJson);
                payload.put("game", "kinstead");
                payload.put("port", HTTP_PORT);
                byte[] bytes = payload.toString().getBytes(StandardCharsets.UTF_8);
                DatagramPacket packet = new DatagramPacket(bytes, bytes.length, InetAddress.getByName("255.255.255.255"), BEACON_PORT);
                beacon.send(packet);
                Thread.sleep(800);
            }
        } catch (Exception ignored) {
        }
    }

    private String post(String url, String body) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
        connection.setConnectTimeout(1500);
        connection.setReadTimeout(1500);
        connection.setRequestMethod("POST");
        connection.setDoOutput(true);
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        connection.getOutputStream().write(bytes);
        BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream(), StandardCharsets.UTF_8));
        StringBuilder text = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) text.append(line);
        connection.disconnect();
        return text.toString();
    }

    private String get(String url) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
        connection.setConnectTimeout(1500);
        connection.setReadTimeout(1500);
        BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream(), StandardCharsets.UTF_8));
        StringBuilder text = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) text.append(line);
        connection.disconnect();
        return text.toString();
    }

    private String okHost() {
        return "{\"ok\":true,\"address\":\"" + localAddress() + "\"}";
    }

    private String fail(String reason) {
        return "{\"ok\":false,\"reason\":\"" + reason + "\"}";
    }

    static boolean isPrivate(String host) {
        if (host == null) return false;
        String[] parts = host.split("\\.");
        if (parts.length != 4) return false;
        try {
            int a = Integer.parseInt(parts[0]);
            int b = Integer.parseInt(parts[1]);
            if (a == 10 || a == 127) return true;
            if (a == 192 && b == 168) return true;
            if (a == 172 && b >= 16 && b <= 31) return true;
            return a == 169 && b == 254;
        } catch (Exception error) {
            return false;
        }
    }
}
