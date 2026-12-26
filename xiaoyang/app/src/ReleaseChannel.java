package cn.xiaoyang.footprints;

import java.io.*;
import java.net.URL;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import java.util.concurrent.*;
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

    private static volatile int preferred;
    interface Progress {void show(long done,long total,long bytesPerSecond);}
    interface Validator<T>{T open(byte[] raw)throws Exception;}

    static byte[] readPackage(InputStream source,long total,Progress progress)throws IOException{
        return readPackage(source,total,progress,System.nanoTime());
    }
    private static byte[] readPackage(InputStream source,long total,Progress progress,long start)throws IOException{
        try(InputStream in=source;ByteArrayOutputStream out=new ByteArrayOutputStream()){
            long tick=start;
            int base=0;
            byte[] block=new byte[16384];
            for(int n;(n=in.read(block))!=-1;){
                if(Thread.currentThread().isInterrupted())throw new InterruptedIOException();
                if(n>UpdateFiles.LIMIT-out.size())throw new IOException("Too large");
                out.write(block,0,n);
                long now=System.nanoTime();
                if(now-tick>=200_000_000L || base==0){
                    progress.show(out.size(),total,(out.size()-base)*1000000000L/Math.max(now-tick,1000000L));
                    base=out.size();tick=now;
                }
            }
            if(total>0&&total!=out.size())throw new IOException("Incomplete package");
            progress.show(out.size(),out.size(),out.size()*1000000000L/Math.max(System.nanoTime()-start,1000000L));
            return out.toByteArray();
        }
    }
    private static <T> T fetch(int i,String name,int limit,long expected,Progress progress,Validator<T> validate)throws Exception{
        String suffix=i==1?"?ref=main":"";
        if(progress==null)suffix+=(i==1?"&":"?")+"v="+System.currentTimeMillis()/60000;
        HttpsURLConnection c=(HttpsURLConnection)new URL(ROOTS[i]+name+suffix).openConnection();
        try{
            c.setConnectTimeout(6500);
            c.setReadTimeout(progress==null?8500:15000);
            c.setUseCaches(false);c.setInstanceFollowRedirects(false);
            c.setRequestProperty("User-Agent","Xiaoyang-Android");
            c.setRequestProperty("Accept-Encoding","identity");
            if(i==1)c.setRequestProperty("Accept","application/vnd.github.raw+json");
            long started=System.nanoTime();
            if(c.getResponseCode()!=200)throw new IOException("HTTP "+c.getResponseCode());
            long size=c.getContentLengthLong();
            if(size>limit||expected>limit)throw new IOException("Too large");
            if(progress==null)return validate.open(UpdateFiles.read(c.getInputStream(),limit));
            return validate.open(readPackage(c.getInputStream(),expected>0?expected:size,progress,started));
        }finally{c.disconnect();}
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
        // Race only the tiny signed index. Download the APK once, from the winner first.
        int first=preferred;
        ExecutorService pool=Executors.newFixedThreadPool(2);
        try{
            List<Callable<Map.Entry<Integer,String>>> jobs=new ArrayList<>();
            for(int k=0;k<2;k++){
                final int source=(first+k)%2;
                jobs.add(()->{
                    if(source!=first)Thread.sleep(650);
                    String json=fetch(source,"latest.signed",INDEX_LIMIT,0,null,ReleaseChannel::openIndex);
                    return new AbstractMap.SimpleImmutableEntry<>(source,json);
                });
            }
            Map.Entry<Integer,String> result=pool.invokeAny(jobs);
            preferred=result.getKey();
            return result.getValue();
        }catch(ExecutionException e){
            if(e.getCause() instanceof Exception)throw (Exception)e.getCause();
            throw new IOException(e);
        }finally{pool.shutdownNow();}
    }
    static byte[] download(String file,String hash)throws Exception{
        return download(file,hash,0,(done,total,speed)->{});
    }
    static byte[] download(String file,String hash,long size,Progress progress)throws Exception{
        if(!file.matches("xiaoyang-[0-9]+\\.[0-9]+\\.[0-9]+-[0-9]{4}-[0-9]{2}-[0-9]{2}\\.apk"))
            throw new GeneralSecurityException("Invalid release filename");
        int first=preferred;
        for(int k=0;k<2;k++){
            if(Thread.currentThread().isInterrupted())throw new InterruptedIOException();
            int source=(first+k)%2;
            progress.show(0,size,0);
            try{
                byte[] result=fetch(source,file,UpdateFiles.LIMIT,size,progress,b->{
                    if(!UpdateFiles.digest(b).equals(hash))throw new GeneralSecurityException("Package mismatch");
                    return b;
                });
                preferred=source;
                return result;
            }catch(Exception failure){if(k==1)throw failure;}
        }
        throw new IOException("No download source");
    }
}
