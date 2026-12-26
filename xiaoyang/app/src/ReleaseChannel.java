package cn.xiaoyang.footprints;

import java.io.*;
import java.net.URL;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import javax.net.ssl.HttpsURLConnection;
import static java.nio.charset.StandardCharsets.*;

final class ReleaseChannel {
    static final String REPO="zacharyyang2026-cmd/zachary";
    private static final String PUBLISHER="MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAqiMPatpfVByx2ih6New5uv3eNvzi5CRBenxsH94UHzwmj04l+nTSGTflDnVivxWZoe4ZiirBKKJy5GvCgXu7PjXgZU/l48rEKji97J4ZxhQVZdWilwKOIQMVcbKZaInUeTw4DnUK9Qq0avNtrT5cm27MuVz1sQ84qOuILgFhlv+SmNMWXT3z5Afqvb2RYRbKF6gg69qsFOz5runeU+bKmWobwD0/GARjt/L7frVRRcb0wCWaWtpNr9Te9oodzChvGWnZVEqS+A/5ltiQMJAm2XmxQYeBLft2PDU/yaNq3YWRl+Go6uifX9MSw5DHL4jTrCxNsoBD38mdlc87zAwxcLeB8vhQYhO4GsrUkBr3QYYR4QNIBKcWcuycIyL28OH0TjSe4qv82yBnekuarPPs84b7rOZ/4WKOQHPA+kZlJ4ZsQq0kbyXRInvVUzVlsOENDrXI+b98HIMxPZsNqJMlrW+46hvt82zdWts2TnPttflGG7Bi+AV33mH2emhVtLuPAgMBAAE=";
    private static final int INDEX_LIMIT=64*1024;
    private static final String[] ROOTS={
        "https://raw.githubusercontent.com/"+REPO+"/main/xiaoyang/releases/",
        "https://api.github.com/repos/"+REPO+"/contents/xiaoyang/releases/"
    };

    interface Validator<T>{T open(byte[] raw)throws Exception;}
    private static <T> T get(String name,int limit,Validator<T> validate)throws Exception{
        Exception failure=null;
        for(int i=0;i<ROOTS.length;i++){
            String suffix=i==1?"?ref=main":"";
            if(name.equals("latest.signed"))suffix+=(i==1?"&":"?")+"v="+System.currentTimeMillis()/60000;
            HttpsURLConnection c=(HttpsURLConnection)new URL(ROOTS[i]+name+suffix).openConnection();
            try{
                c.setConnectTimeout(6500);
                c.setReadTimeout(limit==INDEX_LIMIT?8500:30000);
                c.setUseCaches(false);c.setInstanceFollowRedirects(false);
                c.setRequestProperty("User-Agent","Xiaoyang-Android");
                if(i==1)c.setRequestProperty("Accept","application/vnd.github.raw+json");
                if(c.getResponseCode()!=200)throw new IOException("HTTP "+c.getResponseCode());
                if(c.getContentLengthLong()>limit)throw new IOException("Too large");
                return validate.open(UpdateFiles.read(c.getInputStream(),limit));
            }catch(Exception problem){
                if(failure==null||problem instanceof GeneralSecurityException)failure=problem;
            }finally{c.disconnect();}
        }
        throw failure;
    }

    // The signed file contains an RSA-3072 signature followed by the exact JSON bytes.
    static String openIndex(byte[] data)throws Exception{
        if(data.length<=384||data.length>INDEX_LIMIT)throw new GeneralSecurityException();
        Signature verifier=Signature.getInstance("SHA256withRSA");
        verifier.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.getDecoder().decode(PUBLISHER))));
        verifier.update(data,384,data.length-384);
        if(!verifier.verify(data,0,384))throw new GeneralSecurityException("Publisher signature");
        return new String(data,384,data.length-384,UTF_8);
    }
    static String check()throws Exception{
        return get("latest.signed",INDEX_LIMIT,ReleaseChannel::openIndex);
    }
    static byte[] download(String file,String hash)throws Exception{
        if(!file.matches("xiaoyang-[0-9]+\\.[0-9]+\\.[0-9]+-[0-9]{4}-[0-9]{2}-[0-9]{2}\\.apk"))
            throw new GeneralSecurityException("Invalid release filename");
        return get(file,UpdateFiles.LIMIT,b->{
            if(!UpdateFiles.digest(b).equals(hash))throw new GeneralSecurityException("Package mismatch");
            return b;
        });
    }
}
