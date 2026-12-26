package cn.xiaoyang.footprints;

import java.nio.file.*;
import java.security.GeneralSecurityException;
import java.util.Arrays;
import org.json.JSONObject;

public class NetworkUpdateTest {
    public static void main(String[] args)throws Exception{
        Path folder=Paths.get("releases");
        byte[] index=Files.readAllBytes(folder.resolve("latest.signed"));
        String json=ReleaseChannel.openIndex(index);
        if(!json.equals(new String(Files.readAllBytes(folder.resolve("latest.json")),"UTF-8")))
            throw new AssertionError("Different release JSON");
        for(int pos:new int[]{0,index.length-1}){
            index[pos]^=1;
            try{ReleaseChannel.openIndex(index);throw new AssertionError("Tampering accepted");}
            catch(GeneralSecurityException expected){}
            index[pos]^=1;
        }
        JSONObject meta=new JSONObject(json);
        String file=UpdateFiles.fileName(meta.getString("versionName"),meta.getString("releaseDate"));
        if(!file.equals(meta.getString("file")))throw new AssertionError("Filename mismatch");
        byte[] apk=Files.readAllBytes(folder.resolve(file));
        if(!UpdateFiles.digest(apk).equals(meta.getString("sha256")))throw new AssertionError("Digest mismatch");
        System.out.println("PASS local signed manifest, tamper rejection and APK digest");
        if(args.length>0&&"--offline".equals(args[0]))return;
        if(!json.equals(ReleaseChannel.check()))throw new AssertionError("Online version differs");
        if(!Arrays.equals(apk,ReleaseChannel.download(file,meta.getString("sha256"))))
            throw new AssertionError("Download differs");
        System.out.println("PASS anonymous GitHub check and download: "+file+" ("+apk.length+" bytes)");
    }
}
