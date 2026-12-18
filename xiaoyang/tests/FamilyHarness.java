import cn.xiaoyang.footprints.FamilyLink;
import java.io.*;
import java.util.*;
import static java.nio.charset.StandardCharsets.UTF_8;

public class FamilyHarness {
 public static void main(String[] args) throws Exception{
  Map<String,FamilyLink> links=new HashMap<>();
  BufferedReader input=new BufferedReader(new InputStreamReader(System.in,UTF_8));
  String line;
  try{
   while((line=input.readLine())!=null){
    String[] fields=line.split(" ",-1);
    String key=fields[0],action=fields[1],value=new String(Base64.getDecoder().decode(fields[2]),UTF_8);
    String result="error";
    try{
     if(action.equals("host")){
      links.put(key,FamilyLink.host(value,s->true));result=links.get(key).invite();
     }else if(action.equals("join")){
      links.put(key,new FamilyLink(value));result=links.get(key).exchange("0\n");
     }else if(action.equals("leave")){
      if(links.containsKey(key))links.remove(key).close();
      result="ok";
     }else result=links.get(key).exchange(value);
    }catch(Exception e){if(action.equals("host"))e.printStackTrace();}
    System.out.println(Base64.getEncoder().encodeToString(result.getBytes(UTF_8)));
   }
  }finally{for(FamilyLink link:links.values())link.close();}
 }
}
