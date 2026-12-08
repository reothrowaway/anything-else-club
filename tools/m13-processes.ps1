param([ValidateSet('snapshot','verify')][string]$Mode,[switch]$Comparison)
$ErrorActionPreference='Stop'
$out=(Resolve-Path 'logs/m13').Path
if($Comparison){$out=(Resolve-Path 'logs/m13b').Path}
$tree=@(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CommandLine,CreationDate)
if($Mode -eq 'snapshot'){
    $runtime=@(Get-ChildItem -LiteralPath $out -Directory -Filter 'runtime-*')
    if($runtime.Count -ne 1){throw 'Expected one active rig'}
    $tag=$runtime[0].Name
    $roots=@($tree | Where-Object {
        ($_.Name -in 'msedge.exe','node.exe','vlc.exe' -and $_.CommandLine.Contains($tag)) -or
        ($_.Name -eq 'obs64.exe' -and $_.CommandLine -like '*--collection "QA club load"*') -or
        ($_.Name -eq 'node.exe' -and $_.CommandLine -like '*club/server.mjs 18780*')
    } | ForEach-Object ProcessId)
    if($roots.Count -lt 4){throw 'Incomplete QA process inventory'}
    $ids=$roots
    do{
        $size=$ids.Count
        $ids=@($ids+@($tree | Where-Object {$_.ParentProcessId -in $ids} | ForEach-Object ProcessId) | Sort-Object -Unique)
    }while($ids.Count -gt $size)
    $stamp=[DateTime]::UtcNow.ToString('HHmmssfff')
    $tree | Where-Object {$_.ProcessId -in $ids} | ForEach-Object {
        [pscustomobject]@{pid=$_.ProcessId;name=$_.Name;created=$_.CreationDate.ToUniversalTime().ToString('o')}
    } | ConvertTo-Json | Set-Content -Encoding UTF8 -LiteralPath "$out/pids-$tag-$stamp.json"
    Write-Output "Captured $($ids.Count) QA PIDs"
}else{
    $snapshots=@(Get-ChildItem -LiteralPath $out -File -Filter 'pids-runtime-*.json')
    $survivors=@(foreach($f in $snapshots){
        foreach($p in (Get-Content -Raw -LiteralPath $f.FullName | ConvertFrom-Json)){
            $tree | Where-Object {$_.ProcessId -eq $p.pid -and $_.CreationDate.ToUniversalTime().ToString('o') -eq $p.created} | ForEach-Object ProcessId
        }
    })
    $owners=@($tree | Where-Object {$_.Name -in 'obs64.exe','obs32.exe','obs-browser-page.exe','vlc.exe'})
    $marked=@($tree | Where-Object {$_.Name -in 'node.exe','msedge.exe','vlc.exe' -and $_.CommandLine -match 'm13b?[/\\]runtime-[a-f0-9]{32}|club/server\.mjs 18780'})
    $ports=@([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() | Where-Object {$_.Port -in 4455,9333,18765,18770,18790 -or ($_.Port -ge 18780 -and $_.Port -le 18789)} | ForEach-Object Port)
    $status=[ordered]@{utc=[DateTime]::UtcNow.ToString('o');snapshots=$snapshots.Count;survivingTrackedPids=$survivors;remainingMarkedPids=@($marked | ForEach-Object ProcessId);remainingApps=@($owners | ForEach-Object Name);listeningPorts=$ports}
    $status | ConvertTo-Json | Set-Content -Encoding UTF8 -LiteralPath "$out/process-clearance.json"
    if($survivors.Count -or $owners.Count -or $marked.Count -or $ports.Count){throw 'QA cleanup requires attention'}
}
