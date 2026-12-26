param(
  [Parameter(Mandatory=$true)][ValidateNotNullOrEmpty()][string]$Notes,
  [string]$ReleaseDate=(Get-Date -Format 'yyyy-MM-dd'),
  [switch]$Push
)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (!(Test-Path .signing/lamb.p12) -or !(Test-Path .signing/password)) {throw 'Restore the original local signing key before publishing.'}
if (!$Notes.Trim() -or $Notes.Length -gt 3000) {throw 'Supply 1 to 3000 characters of release notes.'}
[xml]$manifest=Get-Content -Raw app/AndroidManifest.xml -Encoding UTF8
$ver=[string]$manifest.manifest.versionName
$code=[int]$manifest.manifest.versionCode
if ($ver -notmatch '^\d+\.\d+\.\d+$' -or $code -lt 1) {throw 'Invalid manifest version'}
$null=[datetime]::ParseExact($ReleaseDate,'yyyy-MM-dd',[cultureinfo]::InvariantCulture)
$file="xiaoyang-$ver-$ReleaseDate.apk"
$utf8=New-Object System.Text.UTF8Encoding($false)
$meta='releases/latest.json'
$reuse=$false
if(Test-Path $meta){
  $old=Get-Content -Raw $meta -Encoding UTF8 | ConvertFrom-Json
  if($code -lt $old.versionCode -or ($code -eq $old.versionCode -and $ver -ne $old.versionName)){throw 'Increase versionCode for every new version.'}
  if($ver -eq $old.versionName -and $code -ne $old.versionCode){throw 'Use a new versionName.'}
  if($code -eq $old.versionCode){
    if(!$old.releaseDate -or $old.notes -ne $Notes.Trim()){throw 'Existing version. Increment versionCode and versionName to publish other changes.'}
    $ReleaseDate=$old.releaseDate
    $file="xiaoyang-$ver-$ReleaseDate.apk"
    if($file -ne $old.file -or (Get-FileHash "releases/$file").Hash -ne $old.sha256){throw 'Prepared APK mismatch'}
    $reuse=$true
  }
}
if(!$reuse){
$jsfile=Join-Path $PSScriptRoot 'app/assets/app.js'
$js=[IO.File]::ReadAllText($jsfile) -replace "native.installedVersion\(\):'[\d.]+'","native.installedVersion():'$ver'"
$js=$js -replace "const releaseDate='[0-9-]+'","const releaseDate='$ReleaseDate'"
[IO.File]::WriteAllText($jsfile,$js,$utf8)
& ./build.ps1
}else{
  New-Item -ItemType Directory -Force dist | Out-Null
  Copy-Item "releases/$file" 'dist/小羊足迹.apk' -Force
}
$jdk=$env:JAVA_HOME
if(!$jdk){$jdk=(Get-ChildItem .tools/zulu* -Directory | Select-Object -First 1).FullName}
$signer='.tools/android-15/lib/apksigner.jar'
if(!(Test-Path $signer)){$signer=Join-Path $env:ANDROID_HOME 'build-tools/35.0.0/lib/apksigner.jar'}
$apk=(Get-Item 'dist/小羊足迹.apk').FullName
$cert=& "$jdk/bin/java.exe" -jar $signer verify --print-certs $apk
if ($LASTEXITCODE -ne 0 -or !($cert -match '846b0c0420dd90a38dcde91b0609ff4a5f66781c14fcae498078a2ed264f24d4')) {throw 'Unexpected APK signing certificate'}
if(!$reuse){
New-Item -Force -ItemType Directory releases,build/check | Out-Null
tar.exe -xf $apk -C build/check assets
if($LASTEXITCODE -ne 0){throw 'Cannot extract assets'}
node demo/build.cjs
if($LASTEXITCODE -ne 0){throw 'Cannot build preview'}
Copy-Item 'dist/小羊足迹-电脑验收演示.html' releases/preview.html -Force
Copy-Item $apk "releases/$file" -Force
Copy-Item $apk "dist/小羊足迹-v$ver-$ReleaseDate.apk" -Force
$info=[ordered]@{packageName='cn.xiaoyang.footprints';versionName=$ver;versionCode=$code;releaseDate=$ReleaseDate;file=$file;size=(Get-Item $apk).Length;sha256=(Get-FileHash $apk).Hash.ToLowerInvariant();notes=$Notes.Trim()}
[IO.File]::WriteAllText((Join-Path $PSScriptRoot $meta),($info | ConvertTo-Json),$utf8)
$doc=Join-Path $PSScriptRoot 'README.md'
$text=[IO.File]::ReadAllText($doc)
$text=$text -replace '(?s)<!-- latest -->.*?<!-- /latest -->', "<!-- latest -->`n`n[下载小羊足迹 v$ver · $ReleaseDate](https://github.com/zacharyyang2026-cmd/zachary/raw/refs/heads/main/xiaoyang/releases/$file)`n`n<!-- /latest -->"
$heading="### v$ver · $ReleaseDate · versionCode $code"
$pattern='(?ms)^### v'+[regex]::Escape($ver)+' · [^\r\n]+\r?\n.*?(?=^###? |\z)'
$text=[regex]::Replace($text,$pattern,'')
if(!$text.Contains('<!-- history -->')){throw 'Missing README history marker'}
$text=$text -replace '(?s)<!-- history -->\s*',"<!-- history -->"
$text=$text.Replace('<!-- history -->',"<!-- history -->"+[Environment]::NewLine+[Environment]::NewLine+$heading+[Environment]::NewLine+[Environment]::NewLine+$Notes.Trim()+[Environment]::NewLine+[Environment]::NewLine)
[IO.File]::WriteAllText($doc,$text,$utf8)
}
node publish.cjs
if($LASTEXITCODE -ne 0){throw 'Could not sign release metadata'}
Write-Host "Prepared v$ver ($code) $file"
if(!$Push){return}
if(!(Test-Path '.signing/publisher.pem')){throw 'Missing local update publisher key'}
function Invoke-ReleaseGit {
  & git @args
  if($LASTEXITCODE -ne 0){throw 'Git failed. Nothing was force-pushed.'}
}
$clone=Join-Path $PSScriptRoot ('build/publish-'+[guid]::NewGuid().ToString('N'))
Invoke-ReleaseGit clone --depth 1 --branch main https://github.com/zacharyyang2026-cmd/zachary.git $clone
$dest=Join-Path $clone 'xiaoyang'
$prior=Join-Path $dest $meta
if(Test-Path $prior){
  $last=Get-Content -Raw $prior -Encoding UTF8 | ConvertFrom-Json
  if($last.versionCode -ge $code -or (Test-Path (Join-Path $dest "releases/$file"))){throw 'This release is not newer than the published version.'}
}
$paths=@('app/AndroidManifest.xml','app/src/*.java','app/assets/*.html','app/assets/*.js','app/assets/*.css','app/assets/*.svg','app/assets/*.txt','tools/pack-scenes.cjs','demo/moment-*.jpg','app/res/drawable/icon.png','demo/*.cjs','demo/*.html','demo/*.js','tests/*.cjs','tests/*.java','tests/*.mjs','service/*.mjs','publish.cjs','test.cjs','verify-apk.cjs','make-icon.cjs','README.md','.gitignore','build.ps1','release.ps1',$meta,'releases/latest.signed',"releases/$file",'releases/preview.html')
foreach($f in (Get-ChildItem -File -Path $paths -Force)){
  $rel=$f.FullName.Substring($PSScriptRoot.Length+1)
  $target=Join-Path $dest $rel
  New-Item -ItemType Directory -Force (Split-Path $target) | Out-Null
  Copy-Item -LiteralPath $f.FullName -Destination $target -Force
}
Invoke-ReleaseGit -C $clone add -- xiaoyang
Invoke-ReleaseGit -C $clone commit -m "小羊足迹 v$ver"
Invoke-ReleaseGit -C $clone push origin HEAD:main
