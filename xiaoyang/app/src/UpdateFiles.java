package cn.xiaoyang.footprints;

import java.io.*;
import java.security.MessageDigest;
import java.util.Locale;

final class UpdateFiles {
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
}
