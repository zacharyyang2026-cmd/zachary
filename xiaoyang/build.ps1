param([string]$JavaHome=$env:JAVA_HOME,[string]$Sdk=$env:ANDROID_HOME)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (!$JavaHome) { $JavaHome = (Get-ChildItem .tools/zulu* -Directory | Select-Object -First 1).FullName }
if (!$Sdk) {$Sdk = ".tools"}
$bt = "$Sdk\build-tools\35.0.0"
$android = "$Sdk\platforms\android-35\android.jar"
if (Test-Path "$Sdk\android-15\aapt2.exe") {$bt="$Sdk\android-15"; $android="$Sdk\android-35\android.jar"}
function Invoke-BuildStep($executable) {
  & $executable @args
  if ($LASTEXITCODE -ne 0) {throw "Failed $executable"}
}
New-Item -Force -ItemType Directory build,dist,.signing | Out-Null
$stage = "build\apk-" + [Guid]::NewGuid().ToString('N').Substring(0,8)
New-Item -ItemType Directory "$stage\classes" -Force | Out-Null
Invoke-BuildStep "$bt\aapt2.exe" compile --dir app\res -o "$stage\res.zip"
Invoke-BuildStep "$bt\aapt2.exe" link -o "$stage\base.apk" -I $android --manifest app\AndroidManifest.xml -A app\assets "$stage\res.zip"
$sources = @(Get-ChildItem app\src\*.java | ForEach-Object FullName)
Invoke-BuildStep "$JavaHome\bin\javac.exe" -encoding UTF-8 --release 8 -classpath $android -d "$stage\classes" @sources
Invoke-BuildStep "$JavaHome\bin\jar.exe" cf "$stage\app.jar" -C "$stage\classes" .
Invoke-BuildStep "$JavaHome\bin\java.exe" -cp "$bt\lib\d8.jar" com.android.tools.r8.D8 --release --lib $android --min-api 26 --output $stage "$stage\app.jar"
Invoke-BuildStep "$JavaHome\bin\jar.exe" uf "$stage\base.apk" -C $stage classes.dex
Invoke-BuildStep "$bt\zipalign.exe" -f '-p' 4 "$stage\base.apk" "$stage\aligned.apk"
$key = ".signing\lamb.p12"
if (!(Test-Path $key)) {
  [IO.File]::WriteAllText("$PSScriptRoot\.signing\password", [Guid]::NewGuid().ToString("N"))
  Invoke-BuildStep "$JavaHome\bin\keytool.exe" -genkeypair -keystore $key -alias lamb '-storepass:file' ".signing\password" -keyalg RSA -keysize 3072 -validity 15000 -dname 'CN=XiaoYang Footprints'
}
$apk = "$stage\signed.apk"
Invoke-BuildStep "$JavaHome\bin\java.exe" -jar "$bt\lib\apksigner.jar" sign --ks $key --ks-pass file:.signing\password --v4-signing-enabled false --out $apk "$stage\aligned.apk"
Invoke-BuildStep "$JavaHome\bin\java.exe" -jar "$bt\lib\apksigner.jar" verify --verbose $apk
Invoke-BuildStep "$bt\zipalign.exe" -c '-p' 4 $apk
Invoke-BuildStep "$bt\aapt.exe" dump badging $apk

Copy-Item $apk "dist\小羊足迹.apk" -Force


