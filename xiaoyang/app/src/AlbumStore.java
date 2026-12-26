package cn.xiaoyang.footprints;

import android.content.*;
import android.graphics.*;
import android.media.ExifInterface;
import android.net.Uri;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;
import org.json.*;

// Immutable JPEGs. Only identifiers and descriptions travel with ordinary diary writes.
final class AlbumStore {
    private final File folder,staging;
    private static final int LIMIT=12*1024*1024;
    AlbumStore(File filesDir,File cacheDir){
        folder=new File(filesDir,"photos");
        staging=new File(cacheDir,"picked");
    }
    private static File path(File parent,String id)throws IOException{
        if(!id.matches("[0-9a-f]{64}"))throw new IOException();
        return new File(parent,id+".jpg");
    }
    static Set<String> ids(String raw)throws IOException{
        Set<String> found=new LinkedHashSet<>();
        try{
            if(raw.isEmpty())return found;
            JSONObject diary=new JSONObject(raw);
            if(diary.getInt("version")!=1||diary.optJSONArray("items")==null)throw new IOException();
            if(diary.has("photos")){
                JSONArray a=diary.getJSONArray("photos");
                for(int n=0;n<a.length();n++){
                    String id=a.getJSONObject(n).getString("id");
                    if(!id.matches("[0-9a-f]{64}")||!found.add(id))throw new IOException();
                }
            }
        }catch(JSONException e){throw new IOException(e);}
        return found;
    }
    void checkFiles(String raw)throws IOException{
        for(String id:ids(raw))if(!path(folder,id).isFile())throw new IOException();
    }
    void cleanup(String current,String snapshot){
        try{
            if(current.isEmpty())return;
            Set<String> keep=ids(current);keep.addAll(ids(snapshot));
            File[] files=folder.listFiles();
            if(files!=null)for(File f:files){
                String name=f.getName();
                if(name.matches("[0-9a-f]{64}\\.jpg")&&!keep.contains(name.substring(0,64)))f.delete();
            }
        }catch(Exception ignored){} // Keep everything if either manifest is unreadable.
    }
    private static byte[] read(File file)throws IOException{
        return UpdateFiles.read(new FileInputStream(file),LIMIT);
    }
    private static void write(File parent,String id,byte[] data)throws Exception{
        if(data.length<4||data.length>LIMIT||data[0]!=(byte)255||data[1]!=(byte)216||
           !UpdateFiles.digest(data).equals(id))throw new IOException();
        File dest=path(parent,id);
        if(dest.exists()&&Arrays.equals(read(dest),data))return;
        parent.mkdirs();
        File tmp=File.createTempFile("image",".tmp",parent);
        try{
            try(FileOutputStream out=new FileOutputStream(tmp)){out.write(data);out.getFD().sync();}
            if(!tmp.renameTo(dest))throw new IOException();
        }finally{tmp.delete();}
    }
    private static byte[] jpeg(Bitmap b,int quality)throws IOException{
        try{
            ByteArrayOutputStream out=new ByteArrayOutputStream();
            if(!b.compress(Bitmap.CompressFormat.JPEG,quality,out))throw new IOException();
            return out.toByteArray();
        }finally{b.recycle();}
    }
    private static BitmapFactory.Options options(int w,int h,int edge)throws IOException{
        if(w<=0||h<=0)throw new IOException();
        BitmapFactory.Options opts=new BitmapFactory.Options();
        opts.inSampleSize=1;
        while((long)Math.max(w,h)>(long)edge*opts.inSampleSize)opts.inSampleSize*=2;
        return opts;
    }
    private static byte[] thumb(File file)throws IOException{
        BitmapFactory.Options size=new BitmapFactory.Options();size.inJustDecodeBounds=true;
        BitmapFactory.decodeFile(file.getPath(),size);
        Bitmap b=BitmapFactory.decodeFile(file.getPath(),options(size.outWidth,size.outHeight,520));
        if(b==null)throw new IOException();
        return jpeg(b,82);
    }
    private static InputStream open(ContentResolver cr,Uri uri)throws IOException{
        if(uri==null||!"content".equals(uri.getScheme()))throw new IOException();
        InputStream in=cr.openInputStream(uri);
        if(in==null)throw new IOException();
        return in;
    }
    private JSONObject prepare(ContentResolver cr,Uri uri)throws Exception{
        String date="";int orientation=1;
        try(InputStream in=open(cr,uri)){
            ExifInterface ex=new ExifInterface(in);
            String taken=ex.getAttribute(ExifInterface.TAG_DATETIME_ORIGINAL);
            if(taken==null)taken=ex.getAttribute(ExifInterface.TAG_DATETIME);
            if(taken!=null&&taken.length()>=10)date=taken.substring(0,10).replace(':','-');
            orientation=ex.getAttributeInt(ExifInterface.TAG_ORIENTATION,1);
        }catch(IOException ignored){}
        BitmapFactory.Options size=new BitmapFactory.Options();size.inJustDecodeBounds=true;
        try(InputStream in=open(cr,uri)){BitmapFactory.decodeStream(in,null,size);}
        Bitmap b;
        try(InputStream in=open(cr,uri)){
            b=BitmapFactory.decodeStream(in,null,options(size.outWidth,size.outHeight,2880));
        }
        if(b==null)throw new IOException();
        Matrix matrix=new Matrix();
        switch(orientation){
            case 2:matrix.setScale(-1,1);break;
            case 3:matrix.setRotate(180);break;
            case 4:matrix.setScale(1,-1);break;
            case 5:matrix.setRotate(90);matrix.postScale(-1,1);break;
            case 6:matrix.setRotate(90);break;
            case 7:matrix.setRotate(-90);matrix.postScale(-1,1);break;
            case 8:matrix.setRotate(-90);break;
        }
        if(!matrix.isIdentity()){
            Bitmap upright=Bitmap.createBitmap(b,0,0,b.getWidth(),b.getHeight(),matrix,true);
            if(upright!=b)b.recycle();
            b=upright;
        }
        byte[] bytes=jpeg(b,91);
        String id=UpdateFiles.digest(bytes);
        write(staging,id,bytes);
        return new JSONObject().put("id",id).put("date",date)
            .put("thumb","data:image/jpeg;base64,"+encode(thumb(path(staging,id))));
    }
    String pick(ContentResolver cr,Intent intent)throws Exception{
        File[] old=staging.listFiles();
        if(old!=null)for(File f:old)f.delete();
        ClipData clip=intent.getClipData();
        int count=clip==null?1:clip.getItemCount();
        JSONArray rows=new JSONArray();
        for(int i=0;i<Math.min(count,12);i++){
            try{rows.put(prepare(cr,clip==null?intent.getData():clip.getItemAt(i).getUri()));}
            catch(Exception ignored){}
        }
        return new JSONObject().put("rows",rows).put("skipped",count-rows.length()).toString();
    }
    private static String encode(byte[] bytes){return Base64.getEncoder().encodeToString(bytes);}
    String operate(String op,String id,FamilyLink link)throws Exception{
        boolean remote=op.startsWith("remote");
        if(remote&&link==null)throw new IOException();
        File file=path(folder,id);
        if(op.endsWith("Save")){
            byte[] data=read(path(staging,id));
            if(remote)return link.exchange("photoPut:"+id+":"+encode(data));
            write(folder,id,data);return "ok";
        }
        if(remote)return link.exchange((op.endsWith("Full")?"photoFull:":"photoThumb:")+id);
        return encode(op.endsWith("Full")?read(file):thumb(file));
    }
    String share(String command,String current)throws IOException{
        try{
            String[] args=command.split(":",3);
            if("photoPut".equals(args[0])){
                write(folder,args[1],Base64.getDecoder().decode(args[2]));return "ok";
            }
            if(!ids(current).contains(args[1]))throw new IOException();
            return operate("photoFull".equals(args[0])?"localFull":"localThumb",args[1],null);
        }catch(Exception e){throw new IOException(e);}
    }

    void backup(String raw,OutputStream stream,boolean zip)throws Exception{
        Set<String> photos=ids(raw);
        if(!zip){
            if(!photos.isEmpty())throw new IOException();
            stream.write(raw.getBytes(StandardCharsets.UTF_8));return;
        }
        try(ZipOutputStream out=new ZipOutputStream(stream)){
            out.putNextEntry(new ZipEntry("diary.json"));
            out.write(raw.getBytes(StandardCharsets.UTF_8));out.closeEntry();
            out.setLevel(Deflater.NO_COMPRESSION);
            for(String id:photos){
                byte[] bytes=read(path(folder,id));
                if(!UpdateFiles.digest(bytes).equals(id))throw new IOException();
                out.putNextEntry(new ZipEntry("photos/"+id+".jpg"));
                out.write(bytes);out.closeEntry();
            }
        }
    }
    private static byte[] entry(InputStream in,int limit)throws IOException{
        return UpdateFiles.read(new FilterInputStream(in){@Override public void close(){}},limit);
    }
    String restore(InputStream stream,int limit)throws Exception{
        BufferedInputStream in=new BufferedInputStream(stream);
        in.mark(2);boolean zip=in.read()=='P';in.reset();
        if(!zip){
            String raw=new String(UpdateFiles.read(in,limit),StandardCharsets.UTF_8);
            checkFiles(raw);return raw;
        }
        try(ZipInputStream input=new ZipInputStream(in)){
            ZipEntry first=input.getNextEntry();
            if(first==null||!"diary.json".equals(first.getName()))throw new IOException();
            String raw=new String(entry(input,limit),StandardCharsets.UTF_8);
            Set<String> remaining=ids(raw);
            ZipEntry e;
            while((e=input.getNextEntry())!=null){
                if(!e.getName().matches("photos/[a-f0-9]{64}\\.jpg"))throw new IOException();
                String id=e.getName().substring(7,71);
                if(!remaining.remove(id))throw new IOException();
                write(folder,id,entry(input,LIMIT));
            }
            if(!remaining.isEmpty())throw new IOException();
            return raw;
        }
    }
}
