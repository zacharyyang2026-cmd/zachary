package cn.xiaoyang.footprints;

import android.app.AlertDialog;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.text.InputType;
import android.view.View;
import android.view.WindowManager;
import android.widget.EditText;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

final class Updates {
    static final int PERMISSION=40, PICK=41;
    private final MainActivity activity;
    private final PackageManager pm;
    private final PackageInfo self;
    private final ExecutorService pool=Executors.newSingleThreadExecutor();
    private final Handler ui=new Handler(Looper.getMainLooper());
    private volatile FamilyLink sending;
    private volatile boolean disposed;
    private volatile boolean processing;
    private volatile String credential,verifiedHash;
    private JSONObject latest;
    private final Runnable forget=()->credential=null;
    private final Runnable expire=()->{stopSharing();reply("expired","分享已到期，请重新生成更新码。");};

    Updates(MainActivity a){
        activity=a;pm=a.getPackageManager();
        try{self=pm.getPackageInfo(a.getPackageName(),PackageManager.GET_SIGNATURES);}
        catch(Exception e){throw new IllegalStateException(e);}
    }
    String version(){return self.versionName;}
    private void reply(String status,String value){
        if(!disposed)activity.invoke("updateResult",status+"\n"+value);
    }
    private void fail(String message){reply("error",message);}
    private void run(String note,Job job){
        if(processing||disposed)return;
        processing=true;reply("wait",note);
        pool.execute(()->{
            try{job.start();}
            catch(SecurityException e){fail("无法读取私有仓库，请确认令牌对 zachary 有内容读取权限，或改用浏览器。");}
            catch(Exception e){fail("操作未完成，请检查网络、更新码或所选安装包后重试。");}
            finally{processing=false;}
        });
    }
    private interface Job {void start()throws Exception;}
    private void ask(){
        EditText input=new EditText(activity);
        input.setHint("仅限此仓库的只读令牌");
        input.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
        input.setSingleLine(true);
        input.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        AlertDialog alert=new AlertDialog.Builder(activity)
          .setTitle("访问私有仓库")
          .setMessage("仅用于向 GitHub 检查和下载本次更新，不会保存到文件。也可以直接用浏览器登录 GitHub。")
          .setView(input).setNegativeButton("取消",null)
          .setNeutralButton("用浏览器",(d,w)->browser())
          .setPositiveButton("检查更新",(d,w)->{
              String value=input.getText().toString().trim();input.setText("");
              if(!value.matches("[A-Za-z0-9_]{12,255}")){fail("请输入有效的只读令牌，或使用浏览器下载。");return;}
              run("正在检查 GitHub 版本…",()->check(value));
          }).create();
        alert.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        alert.show();
    }
    private void check(String token)throws Exception{
        credential=null;
        JSONObject d=new JSONObject(new String(UpdateFiles.get("latest.json",token),StandardCharsets.UTF_8));
        String ver=d.getString("versionName");
        if(!UpdateFiles.fileName(ver).equals(d.getString("file"))||!self.packageName.equals(d.getString("packageName"))||
           !d.getString("sha256").matches("[0-9a-f]{64}")||d.getInt("versionCode")<1)throw new IOException();
        if(d.getInt("versionCode")<=self.versionCode){reply("current",version());return;}
        latest=d;credential=token;ui.removeCallbacks(forget);ui.postDelayed(forget,180000);
        reply("available",ver+"\n"+d.optString("notes",""));
    }
    private void download()throws Exception{
        String token=credential;credential=null;
        if(token==null||latest==null){fail("请重新检查版本，临时授权已过期。");return;}
        byte[] data=UpdateFiles.get(UpdateFiles.fileName(latest.getString("versionName")),token);
        verify(data,latest);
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
            verifiedHash=hash;reply("ready",pkg.versionName);
        }finally{if(verifiedHash==null)f.delete();}
    }
    private void install(){
        if(verifiedHash==null||processing){fail("请先重新获取并验证安装包。");return;}
        if(!pm.canRequestPackageInstalls()){
            reply("permission","需在安卓设置中允许小羊足迹发起安装。返回后仍需确认更新。");return;
        }
        run("正在打开安卓安装界面…",()->{
            File apk=UpdateProvider.file(activity);
            if(!UpdateFiles.digest(UpdateFiles.read(new FileInputStream(apk),UpdateFiles.LIMIT)).equals(verifiedHash)){
                fail("安装包发生变化，请重新获取。");return;
            }
            ui.post(()->{
                if(disposed)return;
                try{
                    Intent i=new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateProvider.APK,UpdateProvider.MIME);
                    i.setClipData(ClipData.newRawUri("小羊足迹",UpdateProvider.APK));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    activity.startActivity(i);
                    reply("opened","请在系统安装界面确认更新。");
                }catch(Exception e){fail("无法打开系统安装界面，请改用浏览器下载。");}
            });
        });
    }
    private void browser(){
        try{activity.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(UpdateFiles.WEB)));}
        catch(Exception e){fail("无法启动浏览器。");}
    }
    private synchronized void stopSharing(){
        ui.removeCallbacks(expire);
        FamilyLink link=sending;sending=null;
        if(link!=null)link.close();
    }
    private synchronized void startSharing()throws Exception{
        stopSharing();
        byte[] apk=UpdateFiles.read(new FileInputStream(self.applicationInfo.sourceDir),UpdateFiles.LIMIT);
        if(disposed)return;
        sending=new FamilyLink(activity.wifiAddress(),Base64.getEncoder().encodeToString(apk),s->false,true);
        ui.postDelayed(expire,600000);
        reply("share","XY-"+sending.invite());
    }
    private void receive(String code)throws Exception{
        if(!code.startsWith("XY-")){fail("请输入以 XY- 开头的更新码，家庭邀请码不能用于更新。");return;}
        try(FamilyLink link=new FamilyLink(code.substring(3),activity.wifiAddress(),true)){
            String r=link.exchange("0\n");
            if(!r.startsWith("1\n"))throw new IOException();
            verify(Base64.getDecoder().decode(r.substring(2)),null);
        }
    }
    void command(String op,String value){
        if(disposed||processing)return;
        try{
            switch(op){
                case "check":ask();break;
                case "browser":browser();break;
                case "download":run("正在下载并校验安装包…",this::download);break;
                case "install":install();break;
                case "permission":
                    activity.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+self.packageName)),PERMISSION);break;
                case "pick":activity.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),PICK);break;
                case "send":
                    if(sending==null)run("正在准备分享当前版本…",this::startSharing);
                    else reply("share","XY-"+sending.invite());
                    break;
                case "copy":
                    if(sending!=null)activity.copyPrivate("小羊足迹更新码","XY-"+sending.invite());
                    break;
                case "stop":stopSharing();reply("stopped","已停止分享");break;
                case "receive":run("正在从家人的手机接收并校验安装包…",()->receive(value.trim()));break;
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
    void close(){disposed=true;credential=null;ui.removeCallbacksAndMessages(null);stopSharing();pool.shutdownNow();}
}
