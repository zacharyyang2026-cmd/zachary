package cn.xiaoyang.footprints;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.zip.*;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;

public class AlbumTest {
    static void require(boolean result){
        if(!result)throw new AssertionError();
    }
    public static void main(String[] args)throws Exception{
        Path tmp=Files.createTempDirectory(Paths.get("build"),"album-test");
        File local=tmp.resolve("local").toFile(),remote=tmp.resolve("remote").toFile();
        AlbumStore dad=new AlbumStore(local,local),mom=new AlbumStore(remote,remote);
        String blank="{\"version\":1,\"items\":[]}";
        ByteArrayOutputStream jpeg=new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(192,192,BufferedImage.TYPE_INT_RGB),"jpg",jpeg);
        byte[] bytes=jpeg.toByteArray();
        String id=UpdateFiles.digest(bytes);
        Path staged=Files.createDirectories(remote.toPath().resolve("picked")).resolve(id+".jpg");
        Files.write(staged,bytes);
        String diary="{\"version\":1,\"items\":[],\"photos\":[{\"id\":\""+id+"\"}]}";
        try(FamilyLink host=FamilyLink.host(blank,s->true);FamilyLink guest=new FamilyLink(host.invite())){
            host.media=dad::share;
            require("ok".equals(mom.operate("remoteSave",id,guest)));
            try{mom.operate("remoteFull",id,guest);throw new AssertionError("unlisted image");}catch(IOException expected){}
            require(guest.exchange("1\n"+diary).startsWith("2\n"));
            require(Arrays.equals(bytes,Base64.getDecoder().decode(mom.operate("remoteFull",id,guest))));
        }
        ByteArrayOutputStream archive=new ByteArrayOutputStream();
        dad.backup(diary,archive,true);
        require(mom.restore(new ByteArrayInputStream(archive.toByteArray()),65536).equals(diary));
        require(Arrays.equals(bytes,Files.readAllBytes(remote.toPath().resolve("photos/"+id+".jpg"))));
        require(mom.restore(new ByteArrayInputStream(blank.getBytes("UTF-8")),65536).equals(blank));
        for(String entry:new String[]{"","../path.jpg","photos/"+id+".jpg"}){
            ByteArrayOutputStream bad=new ByteArrayOutputStream();
            try(ZipOutputStream z=new ZipOutputStream(bad)){
                z.putNextEntry(new ZipEntry("diary.json"));z.write(diary.getBytes("UTF-8"));
                if(!entry.isEmpty()){z.putNextEntry(new ZipEntry(entry));z.write(new byte[]{1,2,3,4});}
            }
            try{mom.restore(new ByteArrayInputStream(bad.toByteArray()),65536);throw new AssertionError("invalid ZIP");}catch(IOException expected){}
            mom.checkFiles(diary);
        }
        mom.cleanup(blank,diary);mom.checkFiles(diary);
        mom.cleanup(blank,blank);require(!Files.exists(remote.toPath().resolve("photos/"+id+".jpg")));
        System.out.println("PASS encrypted JPEG upload/download, ZIP, legacy JSON, invalid backups, snapshot retention and cleanup");
    }
}
