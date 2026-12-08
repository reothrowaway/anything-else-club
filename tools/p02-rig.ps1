# PERF-02 (7 Dec 2026, Claude): the club under the owner's stream load, as M13/M13b (tools/m13-rig.ps1) but on
# Claude's ports: club server 18774, Edge CDP 18775, OBS CEF CDP 18776. Runs the owner's OBS (recording only, never
# streaming) on a COPY of his collection whose lobby browser source shows the club, and his VLC playing the 4K x265
# film from Z: with D3D11 decoding (game capture). Restores his OBS/VLC files by hash, deletes the recordings.
#   powershell -File tools/p02-rig.ps1 -Mode base|diag|ab [-Legs 30,60,edge]
param([ValidateSet('base','diag','ab','smoke','feat','fix')][string]$Mode='base',[string]$Legs='30,60,edge')
$ErrorActionPreference='Stop'
$root=(Get-Location).Path
if(!(Test-Path -LiteralPath "$root/club/server.mjs")){throw 'Run from mrmouton/'}
$out=[IO.Directory]::CreateDirectory((Join-Path $root 'logs/perf02')).FullName
$obsRoot=Join-Path $env:APPDATA 'obs-studio'
$source="$obsRoot/basic/scenes/Moobies_1440p_transitions.json"
$copy="$obsRoot/basic/scenes/QA_club_perf02.json"
$profile="$obsRoot/basic/profiles/Angelthump_h264_1440p/basic.ini"
$prefs="$env:APPDATA/vlc/vlcrc"
$movie='Z:\Torrent Downloads\Game.of.Thrones.S04.2160p.UHD.BluRay.x265-FLAME[rartv]\flame-game.of.thrones.s04e10.2160p.uhd.bluray.x265.mkv'
$obsBin="$env:ProgramFiles/obs-studio/bin/64bit"
$vlcBin="$env:ProgramFiles/VideoLAN/VLC"
$python="$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe"
$videos=[Environment]::GetFolderPath('MyVideos')
$ws=(Get-Content -Raw "$obsRoot/plugin_config/obs-websocket/config.json" | ConvertFrom-Json).server_port
$ports=@([int]$ws,18765,18770,18790,18774,18775,18776)
function Listeners { @([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() | Where-Object Port -in $ports | ForEach-Object Port) }
function AssertIdle {
    if(Get-Process obs64,obs32,obs-browser-page,vlc -ErrorAction SilentlyContinue){throw 'Owner application (OBS/VLC) open: not starting'}
    if(@(Listeners).Count){throw "Owner or PERF-02 port in use: $(Listeners)"}
}
# another job's Blender (CPU or GPU) skews timing: wait up to 40 min for it to end
for($i=0;$i -lt 480 -and (Get-Process blender -ErrorAction SilentlyContinue);$i++){if($i -eq 0){Write-Output 'Blender running: waiting'};Start-Sleep -Seconds 5}
if(Get-Process blender -ErrorAction SilentlyContinue){throw 'Blender still running after 40 min'}
AssertIdle
if(!(Test-Path -LiteralPath $movie -PathType Leaf)){throw 'Film on Z: unavailable'}
if(!(Select-String -Quiet -Pattern '^Claude PERF-02 .*\| TIMING' -LiteralPath '../standby/WORKING-ON.md')){throw 'Missing PERF-02 claim in WORKING-ON.md'}
if((Test-Path -LiteralPath $copy) -or (Test-Path -LiteralPath "$copy.bak")){throw 'QA collection path occupied'}
if([IO.DriveInfo]::new('C').AvailableFreeSpace -lt 12GB){throw 'Low recording disk space'}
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
$env:P02_RUNTIME=$runtime
$env:P02_VIDEOS=$videos
$env:P02_MODE=$Mode
$env:P02_LEGS=$Legs
$madeCopy=$false
$touched=$false
function Launch($tag,$exe,$arguments,$wd){
    $owned[$tag]=Start-Process -FilePath $exe -ArgumentList $arguments -WorkingDirectory $wd -WindowStyle Hidden -PassThru -RedirectStandardOutput "$runtime/$tag.out" -RedirectStandardError "$runtime/$tag.err"
}
try {
    [void][IO.Directory]::CreateDirectory($runtime)
    [void][IO.Directory]::CreateDirectory("$runtime/state")
    # the test server keeps its settings here, never in club/data/state (the switches are flipped during the A/B)
    Copy-Item -LiteralPath "$root/club/data/state/settings.json" -Destination "$runtime/state/settings.json"
    [IO.File]::WriteAllBytes("$runtime/vlcrc",$backup[$prefs])
    $env:P02_SOURCE=$source
    $env:P02_COPY=$copy
    AssertIdle
    node -e "const f=require('fs'),j=JSON.parse(f.readFileSync(process.env.P02_SOURCE));if(j.name!=='Moobies 1440p transitions')throw Error('owner collection');const b=j.sources.find(s=>s.id==='browser_source'&&s.name==='Browser');if(!b||b.settings.width!==2560||b.settings.height!==1440)throw Error('browser dimensions');b.settings.url='http://127.0.0.1:18774/?hint=0&director=0';j.name='QA club perf02';j.current_scene=j.current_program_scene='DinkDonk Lobby';f.writeFileSync(process.env.P02_COPY,JSON.stringify(j),{flag:'wx'})"
    if($LASTEXITCODE){throw 'QA copy failed'}
    $madeCopy=$true
    $env:CLUB_STATE="$runtime/state"
    Launch 'server' 'node' 'club/server.mjs 18774' $root
    Remove-Item Env:CLUB_STATE
    $touched=$true
    Launch 'vlc' "$vlcBin/vlc.exe" @('--config',('"'+"$runtime/vlcrc"+'"'),'--no-one-instance','--loop','--gain=0','--no-volume-save','--no-qt-recentplay','--no-qt-updates-notif','--avcodec-hw=d3d11va',('"'+$movie+'"')) $vlcBin
    Launch 'obs' "$obsBin/obs64.exe" '--collection "QA club perf02" --profile "Angelthump h264 1440p" --minimize-to-tray --disable-shutdown-check --remote-debugging-port=18776' $obsBin
    $env:M13_OBS_PID=[string]$owned.obs.Id
    $env:M13_VLC_PID=[string]$owned.vlc.Id
    $env:M13_SERVER_PID=[string]$owned.server.Id
    node tools/p02-measure.mjs
    if($LASTEXITCODE){throw 'Measurement failed'}
} finally {
    $problems=@()
    if($owned.obs -and !$owned.obs.HasExited){
        & $python tools/p02-close.py $owned.obs.Id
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
    Start-Sleep -Seconds 3
    $hashes=@{}
    foreach($f in $originals.Keys){$hashes[[IO.Path]::GetFileName($f)]=((Get-FileHash -LiteralPath $f).Hash -eq $originals[$f])}
    $freePorts=@(Listeners)
    $apps=@(Get-Process obs64,obs32,obs-browser-page,vlc -ErrorAction SilentlyContinue | ForEach-Object ProcessName)
    $marked=@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe' or Name='node.exe'" | Where-Object {$_.CommandLine -and ($_.CommandLine.Contains("runtime-$id") -or $_.CommandLine -like '*club/server.mjs 18774*')} | ForEach-Object ProcessId)
    $left=@(Get-ChildItem -LiteralPath $videos -File | Where-Object {!$existing.ContainsKey($_.FullName)}).Count
    $audit=[ordered]@{time=[DateTime]::UtcNow.ToString('o');run=$id;mode=$Mode;legs=$Legs;hashMatches=$hashes;originalSelectionRestored=(@($expected | Where-Object {(Get-Content -LiteralPath $iniPaths[0]) -notcontains $_}).Count -eq 0);qaCollectionRemoved=(!(Test-Path $copy) -and !(Test-Path "$copy.bak"));recordingsDeleted=$removed;newVideoFilesRemaining=$left;remainingListeners=$freePorts;remainingApps=$apps;remainingMarkedPids=$marked;ownedProcessesExited=(@($owned.Values | Where-Object {!$_.HasExited}).Count -eq 0);errors=$problems}
    if((Test-Path -LiteralPath $runtime) -and !$problems.Count -and !$left -and !$marked.Count){
        foreach($keep in 'server.out','server.err','guard.log'){if(Test-Path "$runtime/$keep"){Copy-Item -LiteralPath "$runtime/$keep" -Destination "$out/$Mode-$id-$keep"}}
        Remove-Item -LiteralPath $runtime -Recurse -Force
    }
    $audit | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 -LiteralPath "$out/restore-$Mode-$id.json"
    Write-Output ($audit | ConvertTo-Json -Depth 4)
    if($hashes.Values -contains $false -or $problems.Count -or $left -or $freePorts.Count -or $apps.Count -or $marked.Count -or !$audit.ownedProcessesExited){throw 'Restore audit requires attention'}
}
