package cn.xiaoyang.footprints;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.*;
import javax.crypto.*;
import javax.crypto.spec.*;

// One temporary, private Wi-Fi room. Only its host persists the family diary.
public final class FamilyLink implements Closeable {
    public interface Storage { boolean save(String json); }
    static final int MAX=32*1024*1024;
    private static final SecureRandom RANDOM=new SecureRandom();
    private final Storage storage;
    private final boolean updates;
    private final SecretKeySpec key;
    private final InetSocketAddress endpoint;
    private final ServerSocket server;
    private final InetAddress source;
    private final ExecutorService workers;
    private volatile boolean closed;
    private long revision=1;
    private String current;
    private static byte[] random(int n){byte[] b=new byte[n];RANDOM.nextBytes(b);return b;}
    private static InetAddress localIp() throws IOException{
        InetAddress fallback=null;
        for(NetworkInterface nic:Collections.list(NetworkInterface.getNetworkInterfaces())){
            if(!nic.isUp()||nic.isLoopback())continue;
            for(InetAddress ip:Collections.list(nic.getInetAddresses())){
                if(ip instanceof Inet4Address && ip.isSiteLocalAddress()){
                    if(nic.getName().startsWith("wlan"))return ip;
                    if(!nic.isPointToPoint()&&fallback==null)fallback=ip;
                }
            }
        }
        if(fallback==null)throw new IOException("No local Wi-Fi");
        return fallback;
    }
    public static FamilyLink host(String data,Storage store) throws IOException{
        return new FamilyLink(localIp(),data,store);
    }
    FamilyLink(InetAddress ip,String data,Storage store) throws IOException{
        this(ip,data,store,false);
    }
    FamilyLink(InetAddress ip,String data,Storage store,boolean updates)throws IOException{
        this.updates=updates;
        current=data;storage=store;source=ip;
        key=new SecretKeySpec(random(16),"AES");
        server=new ServerSocket(0,8,ip);
        endpoint=(InetSocketAddress)server.getLocalSocketAddress();
        workers=new ThreadPoolExecutor(0,6,20,TimeUnit.SECONDS,new SynchronousQueue<Runnable>());
        Thread loop=new Thread(this::listen,"family-room");
        loop.setDaemon(true);loop.start();
    }
    public String invite(){
        return endpoint.getAddress().getHostAddress()+":"+endpoint.getPort()+"/"+Base64.getUrlEncoder().withoutPadding().encodeToString(key.getEncoded());
    }
    public FamilyLink(String invite) throws IOException{this(invite,null);}
    public FamilyLink(String invite,InetAddress local) throws IOException{
        this(invite,local,false);
    }
    FamilyLink(String invite,InetAddress local,boolean updates)throws IOException{
        this.updates=updates;
        source=local;
        if(!invite.matches("[0-9]{1,3}(\\.[0-9]{1,3}){3}:[0-9]{1,5}/[A-Za-z0-9_-]{22}"))throw new IOException("Invalid invitation");
        String[] parts=invite.split("[:/]");
        InetAddress ip=InetAddress.getByName(parts[0]);
        if(!ip.isSiteLocalAddress())throw new IOException("Not a local address");
        endpoint=new InetSocketAddress(ip,Integer.parseInt(parts[1]));
        key=new SecretKeySpec(Base64.getUrlDecoder().decode(parts[2]),"AES");
        server=null;storage=null;workers=null;
    }
    private void listen(){
        while(!closed){
            try{
                Socket connection=server.accept();
                try{workers.execute(()->serve(connection));}
                catch(RejectedExecutionException full){connection.close();}
            }catch(IOException stop){break;}
        }
    }
    private Cipher cipher(int mode,byte[] iv,byte[] challenge,int direction) throws Exception{
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
        c.init(mode,key,new GCMParameterSpec(128,iv));
        c.updateAAD(challenge);
        if(updates)c.updateAAD(new byte[]{85,80,68});
        c.updateAAD(new byte[]{(byte)direction});
        return c;
    }
    private void send(DataOutputStream out,String data,byte[] challenge,int direction) throws Exception{
        byte[] iv=random(12);
        byte[] encrypted=cipher(Cipher.ENCRYPT_MODE,iv,challenge,direction).doFinal(data.getBytes(StandardCharsets.UTF_8));
        out.writeInt(encrypted.length);out.write(iv);out.write(encrypted);out.flush();
    }
    private String receive(DataInputStream in,byte[] challenge,int direction) throws Exception{
        int n=in.readInt();
        if(n<16||n>MAX+100)throw new IOException();
        byte[] iv=new byte[12];in.readFully(iv);
        byte[] buf=new byte[8192];ByteArrayOutputStream data=new ByteArrayOutputStream();
        while(n>0){int count=in.read(buf,0,Math.min(n,buf.length));if(count<0)throw new EOFException();data.write(buf,0,count);n-=count;}
        return new String(cipher(Cipher.DECRYPT_MODE,iv,challenge,direction).doFinal(data.toByteArray()),StandardCharsets.UTF_8);
    }
    private void serve(Socket socket){
        try(Socket s=socket){
            if(!s.getInetAddress().isSiteLocalAddress())return;
            s.setSoTimeout(7000);
            DataInputStream in=new DataInputStream(s.getInputStream());
            DataOutputStream out=new DataOutputStream(s.getOutputStream());
            byte[] challenge=random(24);out.write(challenge);out.flush();
            String request=receive(in,challenge,1);
            String reply=apply(request);
            if(!closed)send(out,reply,challenge,2);
        }catch(Exception ignored){/* unauthenticated or disconnected peer */}
    }
    // A stale save never replaces a newer snapshot.
    private synchronized String apply(String request) throws IOException{
        if(closed)throw new IOException();
        int p=request.indexOf('\n');
        long expected=Long.parseLong(request.substring(0,p));
        String data=request.substring(p+1);
        if(!data.isEmpty()){
            if(revision!=expected)return "conflict\n";
            if(!storage.save(data))return "failed\n";
            current=data;revision++;
            return revision+"\n";
        }
        return revision+"\n"+(expected==revision?"":current);
    }
    public String exchange(String request) throws Exception{
        if(closed)throw new IOException();
        if(server!=null)return apply(request);
        try(Socket s=new Socket()){
            if(source!=null)s.bind(new InetSocketAddress(source,0));
            s.connect(endpoint,3500);s.setSoTimeout(9000);
            DataInputStream in=new DataInputStream(s.getInputStream());
            DataOutputStream out=new DataOutputStream(s.getOutputStream());
            byte[] challenge=new byte[24];in.readFully(challenge);
            send(out,request,challenge,1);
            return receive(in,challenge,2);
        }
    }
    @Override public synchronized void close(){
        closed=true;
        if(server!=null){
            try{server.close();}catch(IOException ignored){}
            workers.shutdownNow();
        }
    }
}
