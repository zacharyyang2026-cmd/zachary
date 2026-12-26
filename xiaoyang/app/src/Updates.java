package cn.xiaoyang.footprints;

import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONObject;

final class Updates {
    static final int PERMISSION=40, PICK=41;
    private final MainActivity activity;
    private final PackageManager pm;
    private final PackageInfo self;
    private final ExecutorService pool=Executors.newSingleThreadExecutor();
    private final Handler ui=new Handler(Looper.getMainLooper());
    private volatile boolean disposed;
    private volatile boolean processing;
    private volatile String verifiedHash;
    private volatile boolean silent;
    private JSONObject latest;

    Updates(MainActivity a){
        activity=a;pm=a.getPackageManager();
        try{self=pm.getPackageInfo(a.getPackageName(),PackageManager.GET_SIGNATURES);}
        catch(Exception e){throw new IllegalStateException(e);}
    }
    String version(){return self.versionName;}
    private void reply(String status,String value){
        if(!disposed&&(!silent||"available".equals(status)))
            activity.invoke(silent?"autoUpdateResult":"updateResult",status+"\n"+value);
    }
    private void fail(String message){reply("error",message);}
    private void run(String note,Job job){run(note,job,false);}
    private void run(String note,Job job,boolean background){
        if(processing||disposed)return;
        silent=background;processing=true;reply("wait",note);
        pool.execute(()->{
            try{job.start();}
            catch(java.security.GeneralSecurityException | SecurityException e){fail("更新文件校验失败，请稍后重试或选择本地安装包。原有资料保持不变。");}
            catch(java.net.SocketTimeoutException e){fail("更新服务连接超时，请切换网络后重试。");}
            catch(Exception e){fail("无法获取更新，请检查网络或安装包后重试。本机资料没有改变。");}
            finally{silent=false;processing=false;}
        });
    }
    private interface Job {void start()throws Exception;}
    private void check()throws Exception{
        latest=null;verifiedHash=null;
        JSONObject d=new JSONObject(ReleaseChannel.check());
        String ver=d.getString("versionName");
        if(!UpdateFiles.fileName(ver,d.getString("releaseDate")).equals(d.getString("file"))||!self.packageName.equals(d.getString("packageName"))||
           !d.getString("sha256").matches("[0-9a-f]{64}")||d.getInt("versionCode")<1)throw new IOException();
        if(d.getInt("versionCode")<self.versionCode){fail("更新源暂未同步到当前版本，请稍后重试。");return;}
        if(d.getInt("versionCode")==self.versionCode){reply("current",version());return;}
        latest=d;
        reply("available",ver+"\n"+d.getString("releaseDate")+"\n"+d.optString("notes",""));
    }
    private void download()throws Exception{
        if(latest==null){fail("请重新检查更新。");return;}
        verify(ReleaseChannel.download(latest.getString("file"),latest.getString("sha256")),latest);
    }
    private void verify(byte[] data,JSONObject expected)throws Exception{
        verifiedHash=null;
        String hash=UpdateFiles.digest(data);
        if(expected!=null&&!hash.equals(expected.getString("sha256"))){fail("安装包与版本清单不一致，已取消更新。");return;}
        File f=UpdateProvider.file(activity);
        try(FileOutputStream out=new FileOutputStream(f)){out.write(data);}
        try{
            PackageInfo pkg=pm.getPackageArchiveInfo(f.getAbsolutePath(),PackageManager.GET_SIGNATURES);
            if(pkg==null||!self.packageName.equals(pkg.packageName)){fail("请选择小羊足迹的 APK 文件。");return;}
            if(expected!=null&&(pkg.versionCode!=expected.getInt("versionCode")||!pkg.versionName.equals(expected.getString("versionName")))){
                fail("安装包的版本与清单不符。");return;
            }
            boolean signer=self.signatures!=null&&self.signatures.length>0&&Arrays.equals(self.signatures,pkg.signatures);
            if(!UpdateFiles.accepts(self.packageName,self.versionCode,pkg.packageName,pkg.versionCode,signer)){
                fail(signer?"收到的版本不高于当前版本，无需更新。":"安装包签名不一致，已阻止安装。");return;
            }
            verifiedHash=hash;
            reply("ready",pkg.versionName+(expected==null?"":" · "+expected.getString("releaseDate")));
        }finally{if(verifiedHash==null)f.delete();}
    }
    private void install(){
        if(verifiedHash==null||processing){fail("请先重新获取并验证安装包。");return;}
        if(!pm.canRequestPackageInstalls()){
            reply("permission","需在安卓设置中允许小羊足迹发起安装。返回后仍需确认更新。");return;
        }
        run("正在备份并校验本机资料…",()->{
            File apk=UpdateProvider.file(activity);
            if(!UpdateFiles.digest(UpdateFiles.read(new FileInputStream(apk),UpdateFiles.LIMIT)).equals(verifiedHash)){
                fail("安装包发生变化，请重新获取。");return;
            }
            if(!activity.snapshotForUpdate()){
                fail("本机备份未完成，已停止安装。请结束家庭共享并检查存储空间。");return;
            }
            ui.post(()->{
                if(disposed)return;
                try{
                    Intent i=new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateProvider.APK,UpdateProvider.MIME);
                    i.setClipData(ClipData.newRawUri("小羊足迹",UpdateProvider.APK));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    activity.startActivity(i);
                    reply("opened","请在系统安装界面确认更新。");
                }catch(Exception e){fail("无法打开系统安装界面，请检查安装权限。");}
            });
        });
    }
    void command(String op,String value){
        if(disposed)return;
        if(processing){
            if(silent&&"check".equals(op)){
                silent=false;reply("wait","正在检查最新版本…");
            }else if(!"auto".equals(op)&&silent)activity.invoke("notifyUser","正在检查更新，请稍后再试");
            return;
        }
        try{
            switch(op){
                case "auto":run("",this::check,true);break;
                case "check":run("正在检查最新版本…",this::check);break;
                case "download":run("正在下载并校验安装包…",this::download);break;
                case "install":install();break;
                case "permission":
                    activity.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+self.packageName)),PERMISSION);break;
                case "pick":activity.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),PICK);break;
            }
        }catch(Exception e){fail("系统暂时无法处理此操作。");}
    }
    void picked(Uri uri){
        if(!"content".equals(uri.getScheme())){fail("请选择系统文件管理器中的安装包。");return;}
        run("正在核对安装包…",()->verify(UpdateFiles.read(activity.getContentResolver().openInputStream(uri),UpdateFiles.LIMIT),null));
    }
    void permissionResult(){
        if(pm.canRequestPackageInstalls())install();else fail("未授予安装权限，已取消更新。");
    }
    void close(){disposed=true;ui.removeCallbacksAndMessages(null);pool.shutdownNow();}
}
