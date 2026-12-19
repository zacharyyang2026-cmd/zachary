package cn.xiaoyang.footprints;

import java.io.*;
import java.security.MessageDigest;
import java.util.Locale;

final class UpdateFiles {
    static final String SERVICE="https://xiaoyang-update-zy26.nativejewel32.chatgpt.site";
    static final int LIMIT=16*1024*1024;
    static String fileName(String version,String date)throws IOException{
        if(!version.matches("[0-9]+\\.[0-9]+\\.[0-9]+"))throw new IOException();
        try{java.time.LocalDate.parse(date);}catch(java.time.DateTimeException e){throw new IOException("Invalid release date");}
        return "xiaoyang-"+version+"-"+date+".apk";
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
    static byte[] identity(InputStream installed)throws Exception{
        MessageDigest digest=MessageDigest.getInstance("SHA-256");
        digest.update("xiaoyang-reader-v1:".getBytes("UTF-8"));
        try(InputStream in=installed){
            byte[] b=new byte[16384];int n;
            while((n=in.read(b))!=-1)digest.update(b,0,n);
        }
        return digest.digest();
    }
    static byte[] fetch(String path,int code,byte[] key)throws Exception{
        long time=System.currentTimeMillis();
        String nonce=java.util.UUID.randomUUID().toString().replace("-","");
        javax.crypto.Mac mac=javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(key,"HmacSHA256"));
        String signed=path+"\n"+code+"\n"+time+"\n"+nonce;
        String proof=java.util.Base64.getEncoder().encodeToString(mac.doFinal(signed.getBytes("UTF-8")));
        byte[] body=("{\"version\":"+code+",\"time\":"+time+",\"nonce\":\""+nonce+"\",\"proof\":\""+proof+"\"}").getBytes("UTF-8");
        javax.net.ssl.HttpsURLConnection c=(javax.net.ssl.HttpsURLConnection)new java.net.URL(SERVICE+path).openConnection();
        try{
            c.setConnectTimeout(12000);c.setReadTimeout(30000);c.setInstanceFollowRedirects(false);
            c.setDoOutput(true);c.setRequestMethod("POST");c.setUseCaches(false);
            c.setFixedLengthStreamingMode(body.length);c.setRequestProperty("Content-Type","application/json");
            try(OutputStream out=c.getOutputStream()){out.write(body);}
            int status=c.getResponseCode();
            if(status==403)throw new SecurityException();
            if(status!=200)throw new IOException("Update service returned "+status);
            return read(c.getInputStream(),path.endsWith("check")?32768:LIMIT);
        }finally{c.disconnect();}
    }
}
