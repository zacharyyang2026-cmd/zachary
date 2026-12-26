package cn.xiaoyang.footprints;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.AtomicFile;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int EXPORT=1, IMPORT=2, PICK_PHOTOS=3, EXPORT_ZIP=4;
    private AlbumStore album;
    private final ExecutorService files=Executors.newSingleThreadExecutor();
    private WebView web;
    private Updates updates;
    private volatile FamilyLink room;
    private volatile String invitation="";
    private volatile boolean disposed;

    private void resetLink(){
        FamilyLink old=room;
        room=null;invitation="";
        if(old!=null)old.close();
    }
    private boolean persistFamily(String raw){
        try{
            JSONObject d=new JSONObject(raw);
            if(d.getInt("version")!=1||d.getJSONArray("members").length()<1||!d.has("active")
               ||!d.has("name")||!d.has("birth")||!d.has("items"))return false;
            d.getJSONArray("items");
            if(!d.has("photos")&&!AlbumStore.ids(new Device().read()).isEmpty())return false;
            album.checkFiles(raw);
            return new Device().write(raw);
        }catch(Exception e){return false;}
    }
    java.net.InetAddress wifiAddress() throws IOException{
        android.net.ConnectivityManager cm=(android.net.ConnectivityManager)getSystemService(CONNECTIVITY_SERVICE);
        for(android.net.Network network:cm.getAllNetworks()){
            android.net.NetworkCapabilities caps=cm.getNetworkCapabilities(network);
            if(caps==null||!caps.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI))continue;
            android.net.LinkProperties props=cm.getLinkProperties(network);
            if(props==null)continue;
            for(android.net.LinkAddress entry:props.getLinkAddresses()){
                java.net.InetAddress address=entry.getAddress();
                if(address instanceof java.net.Inet4Address && address.isSiteLocalAddress())return address;
            }
        }
        throw new IOException("Wi-Fi not available");
    }
    private void linkOperation(String id,String op,String value){
        String result;
        try{
            if(disposed)return;
            if("host".equals(op)){
                resetLink();
                room=new FamilyLink(wifiAddress(),value,this::persistFamily);
                room.media=album::share;
                result=invitation=room.invite();
            }else if("join".equals(op)){
                resetLink();
                room=new FamilyLink(value,wifiAddress());
                result=room.exchange("0\n");
            }else if(op.matches("(remote|local)(Save|Full|Thumb)")){
                result=album.operate(op,value,room);
            }else if("leave".equals(op)){
                resetLink();result="ok";
            }else if("exchange".equals(op)&&room!=null){
                result=room.exchange(value);
            }else throw new IOException();
        }catch(Exception e){
            if("join".equals(op)||"host".equals(op))resetLink();
            result="error";
        }
        if(disposed){resetLink();return;}
        invoke("onFamilyReply",id+"\n"+result);
    }
    private AtomicFile store;
    private AtomicFile snapshot;
    // This file stays in app-private storage and is never part of an update request.
    boolean snapshotForUpdate(){
        synchronized(lock){
            if(room!=null)return false;
            FileOutputStream out=null;
            try{
                byte[] original=store.readFully();
                if(original.length==0)return false;
                JSONObject data=new JSONObject(new String(original,StandardCharsets.UTF_8));
                if(data.getInt("version")!=1||data.optJSONArray("items")==null)return false;
                album.checkFiles(new String(original,StandardCharsets.UTF_8));
                out=snapshot.startWrite();
                out.write(original);
                out.getFD().sync();
                snapshot.finishWrite(out);
                out=null;
                if(!Arrays.equals(original,snapshot.readFully()))return false;
                return Arrays.equals(original,store.readFully());
            }catch(FileNotFoundException missing){
                if(out!=null)snapshot.failWrite(out);
                return !store.getBaseFile().exists()&&!new File(store.getBaseFile()+".bak").exists();
            }catch(Exception failure){
                if(out!=null)snapshot.failWrite(out);
                return false;
            }
        }
    }
    private final Object lock=new Object();
    private static final int SIZE_LIMIT=32*1024*1024;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        album=new AlbumStore(getFilesDir(),getCacheDir());
        updates=new Updates(this);
        store=new AtomicFile(new File(getFilesDir(),"diary.json"));
        snapshot=new AtomicFile(new File(getFilesDir(),"before-update.json"));
        // A first run after a manual upgrade also takes a snapshot before the UI can write.
        String version=updates.version();
        android.content.SharedPreferences preferences=getSharedPreferences("upgrade",MODE_PRIVATE);
        if(!version.equals(preferences.getString("seen",""))&&snapshotForUpdate()){
            preferences.edit().putString("seen",version).apply();
        }
        files.execute(()->{
            synchronized(lock){
                try{
                    String prior=snapshot.getBaseFile().exists()?new String(snapshot.readFully(),StandardCharsets.UTF_8):"";
                    album.cleanup(new Device().read(),prior);
                }catch(Exception ignored){}
            }
        });
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(200,241,234));
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        getWindow().setStatusBarColor(Color.rgb(200,241,234));
        getWindow().setNavigationBarColor(Color.WHITE);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime() | WindowInsets.Type.displayCutout());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        web=new WebView(this);
        root.addView(web,new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Device(),"Lamb");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req){
                Uri u=req.getUrl();
                if("https".equals(u.getScheme()) && ("www.unicef.org".equals(u.getHost()) || "www.cdc.gov".equals(u.getHost()))){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,u));}
                    catch(Exception e){notifyWeb("请使用系统浏览器打开参考资料");}
                }
                return true;
            }
        });
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onBackPressed(){
        web.evaluateJavascript("typeof appBack==='function' && appBack()",value->{
            if(!"true".equals(value))moveTaskToBack(true);
        });
    }
    @Override public void onDestroy(){
        disposed=true;updates.close();resetLink();files.shutdown();
        ((ViewGroup)web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }

    void invoke(String function,String text){
        runOnUiThread(()->{
            if(!isDestroyed()) web.evaluateJavascript(function+"("+JSONObject.quote(text)+")",null);
        });
    }
    private void notifyWeb(String msg){invoke("notifyUser",msg);}

    void copyPrivate(String title,String value){
        android.content.ClipboardManager cb=(android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
        android.content.ClipData clip=android.content.ClipData.newPlainText(title,value);
        if(Build.VERSION.SDK_INT>=33){
            android.os.PersistableBundle extras=new android.os.PersistableBundle();
            extras.putBoolean("android.content.extra.IS_SENSITIVE",true);clip.getDescription().setExtras(extras);
        }
        cb.setPrimaryClip(clip);
    }
    public class Device {
        @JavascriptInterface public boolean autoDownload(){return updates.autoDownload();}
        @JavascriptInterface public void setAutoDownload(boolean enabled){updates.setAutoDownload(enabled);}
        @JavascriptInterface public boolean canAutoUpdate(){return true;}
        @JavascriptInterface public String installedVersion(){return updates.version();}
        @JavascriptInterface public void update(String op,String value){
            runOnUiThread(()->updates.command(op,value));
        }
        @JavascriptInterface public void familyRequest(String id,String op,String value){
            if(!disposed)files.execute(()->linkOperation(id,op,value));
        }
        @JavascriptInterface public void copyInvite(){
            runOnUiThread(()->{
                if(invitation.isEmpty())return;
                copyPrivate("小羊足迹家庭邀请",invitation);
            });
        }
        @JavascriptInterface public String read(){
            synchronized(lock){
                try{return new String(store.readFully(),StandardCharsets.UTF_8);}
                catch(FileNotFoundException e){return store.getBaseFile().exists()?"!":"";}
                catch(IOException e){return "!";}
            }
        }
        @JavascriptInterface public boolean write(String raw){
            synchronized(lock){
                FileOutputStream out=null;
                try{
                    byte[] bytes=raw.getBytes(StandardCharsets.UTF_8);
                    if(bytes.length>SIZE_LIMIT)return false;
                    out=store.startWrite();
                    out.write(bytes);
                    store.finishWrite(out);
                    return true;
                }catch(IOException e){
                    if(out!=null) store.failWrite(out);
                    return false;
                }
            }
        }
        @JavascriptInterface public boolean hasSnapshot(){
            synchronized(lock){return snapshot.getBaseFile().exists();}
        }
        @JavascriptInterface public void recoverSnapshot(){
            files.execute(()->{
                try{
                    String copy;
                    synchronized(lock){copy=new String(snapshot.readFully(),StandardCharsets.UTF_8);}
                    album.checkFiles(copy);
                    invoke("receiveBackup",copy);
                }catch(IOException e){notifyWeb("无法读取升级前的备份");}
            });
        }
        @JavascriptInterface public void pickPhotos(){runOnUiThread(()->choose(PICK_PHOTOS));}
        @JavascriptInterface public void exportData(){
            files.execute(()->{
                try{
                    int op=AlbumStore.ids(read()).isEmpty()?EXPORT:EXPORT_ZIP;
                    runOnUiThread(()->choose(op));
                }catch(Exception e){notifyWeb("无法读取档案");}
            });
        }
        @JavascriptInterface public void importData(){runOnUiThread(()->choose(IMPORT));}
    }

    private void choose(int op){
        boolean exporting=op==EXPORT||op==EXPORT_ZIP;
        Intent i=new Intent(exporting?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(op==PICK_PHOTOS?"image/*":op==EXPORT_ZIP?"application/zip":op==EXPORT?"application/json":"*/*");
        if(op==PICK_PHOTOS)i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
        if(exporting)i.putExtra(Intent.EXTRA_TITLE,"小羊足迹-"+new SimpleDateFormat("yyyy-MM-dd",Locale.US).format(new Date())+(op==EXPORT_ZIP?".zip":".json"));
        try{startActivityForResult(i,op);}
        catch(Exception e){notifyWeb("未找到系统文件选择器");}
    }
    @Override protected void onActivityResult(int op,int result,Intent data){
        super.onActivityResult(op,result,data);
        if(op==Updates.PERMISSION){updates.permissionResult();return;}
        if(result!=RESULT_OK||data==null)return;
        if(op==PICK_PHOTOS){
            notifyWeb("正在整理照片，请稍候");
            files.execute(()->{
                try{invoke("onPickedPhotos",album.pick(getContentResolver(),data));}
                catch(Exception e){notifyWeb("无法读取照片，请重新选择");}
            });
            return;
        }
        if(data.getData()==null)return;
        Uri uri=data.getData();
        if(op==Updates.PICK){updates.picked(uri);return;}
        files.execute(()->{
            try{
                if(op==EXPORT||op==EXPORT_ZIP){
                    String raw=new Device().read();
                    if("!".equals(raw))throw new IOException();
                    if(raw.isEmpty())raw="{\"version\":1,\"name\":\"\",\"birth\":\"\",\"items\":[]}";
                    try(OutputStream o=getContentResolver().openOutputStream(uri,"wt")){
                        album.backup(raw,o,op==EXPORT_ZIP);
                    }
                    notifyWeb("备份已导出");
                }else if(op==IMPORT){
                    try(InputStream in=getContentResolver().openInputStream(uri)){
                        invoke("receiveBackup",album.restore(in,SIZE_LIMIT));
                    }
                }
            }catch(Exception e){notifyWeb("无法读写文件，请检查备份完整性和可用空间");}
        });
    }
}
