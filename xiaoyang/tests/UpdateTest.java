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
    try{UpdateFiles.fileName("1/../../sample");throw new AssertionError();}catch(IOException ok){}
    if(!UpdateFiles.fileName("1.2.0").equals("xiaoyang-1.2.0.apk"))throw new AssertionError();
    InetAddress ip;
    try(FamilyLink probe=FamilyLink.host("",s->false)){
        ip=InetAddress.getByName(probe.invite().split(":")[0]);
    }
    String invite;
    try(FamilyLink server=new FamilyLink(ip,Base64.getEncoder().encodeToString(original),s->false,true)){
        invite=server.invite();
        try(FamilyLink user=new FamilyLink(invite,ip,true)){
            byte[] received=Base64.getDecoder().decode(user.exchange("0\n").substring(2));
            if(!Arrays.equals(received,original))throw new AssertionError("different APK");
            if(!user.exchange("1\nanything").equals("failed\n"))throw new AssertionError();
        }
        try(FamilyLink diaryClient=new FamilyLink(invite,ip)){
            diaryClient.exchange("0\n");throw new AssertionError("wrong channel");
        }catch(IOException expected){}
    }
    try(FamilyLink stale=new FamilyLink(invite,ip,true)){
        stale.exchange("0\n");throw new AssertionError("expired");
    }catch(IOException expected){}
    System.out.println("PASS version policy, exact APK transfer, read-only channel, invitation separation, expiration");
 }
}
