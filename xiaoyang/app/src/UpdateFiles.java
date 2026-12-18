package cn.xiaoyang.footprints;

import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Locale;
import javax.net.ssl.HttpsURLConnection;

final class UpdateFiles {
    static final String REPO="zacharyyang2026-cmd/zachary";
    static final String WEB="https://github.com/"+REPO+"/tree/main/xiaoyang";
    static final int LIMIT=16*1024*1024;
    static String fileName(String version)throws IOException{
        if(!version.matches("[0-9]+\\.[0-9]+\\.[0-9]+"))throw new IOException();
        return "xiaoyang-"+version+".apk";
    }
    static String digest(byte[] bytes)throws Exception{
        StringBuilder b=new StringBuilder();
        for(byte v:MessageDigest.getInstance("SHA-256").digest(bytes))b.append(String.format(Locale.ROOT,"%02x",v & 255));
        return b.toString();
    }
    static byte[] read(InputStream input,int limit)throws IOException{
        try(InputStream in=input;ByteArrayOutputStream buf=new ByteArrayOutputStream()){
            byte[] block=new byte[16384];int n;
            while((n=in.read(block))!=-1){
                if(n>limit-buf.size())throw new IOException("File too large");
                buf.write(block,0,n);
            }
            return buf.toByteArray();
        }
    }
    static boolean accepts(String packageId,int installed,String candidate,int build,boolean sameSigner){
        return packageId.equals(candidate)&&build>installed&&sameSigner;
    }
    static byte[] get(String filename,String credential)throws Exception{
        URL u=new URL("https://api.github.com/repos/"+REPO+"/contents/xiaoyang/releases/"+filename+"?ref=main");
        HttpsURLConnection c=(HttpsURLConnection)u.openConnection();
        try{
            c.setInstanceFollowRedirects(false);c.setUseCaches(false);
            c.setConnectTimeout(12000);c.setReadTimeout(20000);
            c.setRequestProperty("User-Agent","Xiaoyang-Android");
            c.setRequestProperty("Accept","application/vnd.github.raw+json");
            c.setRequestProperty("Authorization","Bearer "+credential);
            int status=c.getResponseCode();
            if(status==401||status==403||status==404)throw new SecurityException();
            if(status!=200)throw new IOException();
            return read(c.getInputStream(),filename.equals("latest.json")?32768:LIMIT);
        }finally{c.disconnect();}
    }
}
