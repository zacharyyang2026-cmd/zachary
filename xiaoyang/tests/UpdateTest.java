package cn.xiaoyang.footprints;

import java.nio.file.*;
import java.util.*;
import java.net.*;
import java.io.*;

public class UpdateTest {
 public static void main(String[] args)throws Exception{
    byte[] original=Files.readAllBytes(Paths.get(args[0]));
    if(!args[1].equals(UpdateFiles.digest(original)))throw new AssertionError("APK digest");
    String pkg="cn.xiaoyang.footprints";
    if(!UpdateFiles.accepts(pkg,2,pkg,3,true)||UpdateFiles.accepts(pkg,3,pkg,2,true)||
      UpdateFiles.accepts(pkg,3,pkg,3,true)||UpdateFiles.accepts(pkg,2,pkg,3,false)||
      UpdateFiles.accepts(pkg,2,"different",3,true))throw new AssertionError("package checks");
    try{UpdateFiles.fileName("1/../../sample","2026-12-19");throw new AssertionError();}catch(IOException ok){}
    if(!UpdateFiles.fileName("1.3.0","2026-12-19").equals("xiaoyang-1.3.0-2026-12-19.apk"))throw new AssertionError();
    try{UpdateFiles.fileName("1.3.0","2026-02-30");throw new AssertionError();}catch(IOException ok){}
    byte[] key=UpdateFiles.identity(new ByteArrayInputStream(original));
    String request="/v1/check\n4\n"+System.currentTimeMillis()+"\n"+UUID.randomUUID().toString().replace("-","");
    javax.crypto.Mac mac=javax.crypto.Mac.getInstance("HmacSHA256");
    mac.init(new javax.crypto.spec.SecretKeySpec(key,"HmacSHA256"));
    Files.write(Paths.get("build/proof.txt"),(request+"\n"+Base64.getEncoder().encodeToString(mac.doFinal(request.getBytes("UTF-8")))).getBytes("UTF-8"));
    System.out.println("PASS version, release date and APK integrity");
 }
}
