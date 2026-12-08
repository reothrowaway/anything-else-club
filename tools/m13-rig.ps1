param([ValidateSet('30','60','edge','all','diagnostic','m13b')][string]$Leg='all')
$ErrorActionPreference='Stop'
$out=(Resolve-Path 'logs/m13').Path
$usageLog=Join-Path $out 'usage-watch.log'
if($Leg -eq 'm13b'){$out=[IO.Directory]::CreateDirectory((Join-Path (Get-Location) 'logs/m13b')).FullName}
$root=(Get-Location).Path
$obsRoot=Join-Path $env:APPDATA 'obs-studio'
$source="$obsRoot/basic/scenes/Moobies_1440p_transitions.json"
$copy="$obsRoot/basic/scenes/QA_club_load.json"
$profile="$obsRoot/basic/profiles/Angelthump_h264_1440p/basic.ini"
$prefs="$env:APPDATA/vlc/vlcrc"
$movie='Z:\Torrent Downloads\Game.of.Thrones.S04.2160p.UHD.BluRay.x265-FLAME[rartv]\flame-game.of.thrones.s04e10.2160p.uhd.bluray.x265.mkv'
$obsBin="$env:ProgramFiles/obs-studio/bin/64bit"
$vlcBin="$env:ProgramFiles/VideoLAN/VLC"
$videos=[Environment]::GetFolderPath('MyVideos')
$ports=@(4455,9333,18765,18770,18780,18785,18790)
function Listeners { @([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() | Where-Object Port -in $ports | ForEach-Object Port) }
function AssertIdle {
    if(Get-Process obs64,obs32,obs-browser-page,vlc,blender -ErrorAction SilentlyContinue){throw 'Owner application or Blender open'}
    if(@(Listeners).Count){throw "Reserved or live port is in use: $(Listeners)"}
}
AssertIdle
$usage=Get-Content -LiteralPath $usageLog -Tail 1
if($usage -notmatch 'weekly used:\s*([\d.]+)%' -or [double]$Matches[1] -ge 95){throw 'Weekly usage stop'}
if(!(Test-Path -LiteralPath $movie -PathType Leaf)){throw 'A18 film unavailable'}
$claim=if($Leg -eq 'm13b'){'^Astra M13b \(via Claude.*\| TIMING'}else{'^Astra M13 \| TIMING'}
if(!(Select-String -Quiet -Pattern $claim -LiteralPath '../standby/WORKING-ON.md')){throw 'Missing GPU reservation'}
if((Test-Path -LiteralPath $copy) -or (Test-Path -LiteralPath "$copy.bak")){throw 'QA collection path occupied'}
if([IO.DriveInfo]::new('C').AvailableFreeSpace -lt 16GB){throw 'Low recording disk space'}
$iniPaths=@("$obsRoot/user.ini","$obsRoot/global.ini",$profile,$prefs)
$backup=@{}
foreach($f in $iniPaths){$backup[$f]=[IO.File]::ReadAllBytes($f)}
$originals=@{}
foreach($f in @($source)+$iniPaths){$originals[$f]=(Get-FileHash -LiteralPath $f).Hash}
$expected=@('Profile=Angelthump h264 1440p','SceneCollection=Moobies 1440p transitions')
foreach($line in $expected){if((Get-Content -LiteralPath $iniPaths[0]) -notcontains $line){throw 'Unexpected owner selection'}}
$owned=@{}
$existing=@{}
Get-ChildItem -LiteralPath $videos -File | ForEach-Object {$existing[$_.FullName]=$true}
$id=[guid]::NewGuid().ToString('N')
$runtime=Join-Path $out "runtime-$id"
$env:M13_RUNTIME=$runtime
$env:M13_VIDEOS=$videos
$madeCopy=$false
$touched=$false
function Launch($tag,$exe,$arguments,$wd){
    $owned[$tag]=Start-Process -FilePath $exe -ArgumentList $arguments -WorkingDirectory $wd -WindowStyle Hidden -PassThru -RedirectStandardOutput "$runtime/$tag.out" -RedirectStandardError "$runtime/$tag.err"
}
try {
    [void][IO.Directory]::CreateDirectory($runtime)
    [IO.File]::WriteAllBytes("$runtime/vlcrc",$backup[$prefs])
    $env:M13_SOURCE=$source
    $env:M13_COPY=$copy
    AssertIdle
    node -e "const f=require('fs'),j=JSON.parse(f.readFileSync(process.env.M13_SOURCE));if(j.name!=='Moobies 1440p transitions')throw Error('owner collection');const b=j.sources.find(s=>s.id==='browser_source'&&s.name==='Browser');if(b.settings.width!==2560||b.settings.height!==1440)throw Error('browser dimensions');b.settings.url='http://127.0.0.1:18780/?hint=0&director=0';j.name='QA club load';j.current_scene=j.current_program_scene='DinkDonk Lobby';f.writeFileSync(process.env.M13_COPY,JSON.stringify(j),{flag:'wx'})"
    if($LASTEXITCODE){throw 'QA copy failed'}
    $madeCopy=$true
    Launch 'server' 'node' 'club/server.mjs 18780' $root
    $touched=$true
    Launch 'vlc' "$vlcBin/vlc.exe" @('--config',('"'+"$runtime/vlcrc"+'"'),'--no-one-instance','--loop','--gain=0','--no-volume-save','--no-qt-recentplay','--no-qt-updates-notif','--avcodec-hw=d3d11va',('"'+$movie+'"')) $vlcBin
    Launch 'obs' "$obsBin/obs64.exe" '--collection "QA club load" --profile "Angelthump h264 1440p" --minimize-to-tray --disable-shutdown-check --remote-debugging-port=9333' $obsBin
    $env:M13_OBS_PID=[string]$owned.obs.Id
    $env:M13_VLC_PID=[string]$owned.vlc.Id
    $env:M13_SERVER_PID=[string]$owned.server.Id
    node tools/m13-measure.mjs $Leg
    if($LASTEXITCODE){throw 'Measurement failed'}
} finally {
    $problems=@()
    if($owned.obs -and !$owned.obs.HasExited){
        & "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe" tools/m13-close.py $owned.obs.Id
        if(!$owned.obs.WaitForExit(60000)){$problems+='QA OBS still running'}
    }
    foreach($tag in 'vlc','server'){if($owned[$tag] -and !$owned[$tag].HasExited){$owned[$tag].Kill();[void]$owned[$tag].WaitForExit(10000)}}
    if($touched -and !(Get-Process obs64,obs32 -ErrorAction SilentlyContinue)){
        foreach($f in $iniPaths){if((Get-FileHash -LiteralPath $f).Hash -ne $originals[$f]){[IO.File]::WriteAllBytes($f,$backup[$f])}}
    }
    if($madeCopy -and !(Get-Process obs64,obs32 -ErrorAction SilentlyContinue)){
        foreach($f in @($copy,"$copy.bak")){if(Test-Path -LiteralPath $f){Remove-Item -LiteralPath $f}}
    }
    $removed=0
    if(Test-Path "$runtime/recordings.jsonl"){
        foreach($p in @(Get-Content "$runtime/recordings.jsonl" | ForEach-Object { [IO.Path]::GetFullPath(($_ | ConvertFrom-Json).path) } | Sort-Object -Unique)){
            if($existing.ContainsKey($p) -or ([IO.Path]::GetDirectoryName($p) -ine $videos)){throw 'Unexpected recording cleanup path'}
            if(Test-Path -LiteralPath $p){Remove-Item -LiteralPath $p;$removed++}
        }
    }
    $hashes=@{}
    foreach($f in $originals.Keys){$hashes[[IO.Path]::GetFileName($f)]=((Get-FileHash -LiteralPath $f).Hash -eq $originals[$f])}
    $freePorts=@(Listeners)
    $apps=@(Get-Process obs64,obs32,obs-browser-page,vlc,blender -ErrorAction SilentlyContinue | ForEach-Object ProcessName)
    $left=@(Get-ChildItem -LiteralPath $videos -File | Where-Object {!$existing.ContainsKey($_.FullName)}).Count
    $audit=[ordered]@{time=[DateTime]::UtcNow.ToString('o');run=$id;leg=$Leg;hashMatches=$hashes;originalSelectionRestored=(@($expected | Where-Object {(Get-Content -LiteralPath $iniPaths[0]) -notcontains $_}).Count -eq 0);qaCollectionRemoved=(!(Test-Path $copy) -and !(Test-Path "$copy.bak"));recordingsDeleted=$removed;newVideoFilesRemaining=$left;remainingListeners=$freePorts;remainingApps=$apps;ownedProcessesExited=(@($owned.Values | Where-Object {!$_.HasExited}).Count -eq 0);errors=$problems}
    if((Test-Path -LiteralPath $runtime) -and [IO.Path]::GetDirectoryName((Resolve-Path -LiteralPath $runtime).Path) -eq $out -and [IO.Path]::GetFileName($runtime) -eq "runtime-$id" -and !$problems.Count -and !$left){
        Remove-Item -LiteralPath $runtime -Recurse -Force
    }
    $audit | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 -LiteralPath "$out/restore-$id.json"
    if($hashes.Values -contains $false -or $problems.Count -or $left -or $freePorts.Count -or $apps.Count -or !$audit.ownedProcessesExited){throw 'Restore audit requires attention'}
}
