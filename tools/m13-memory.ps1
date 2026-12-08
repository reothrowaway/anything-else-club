$ErrorActionPreference='Stop'
$parents=@([int]$env:M13_OBS_PID,[int]$env:M13_VLC_PID,[int]$env:M13_SERVER_PID,[int]$env:M13_EDGE_PID)
$tree=Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,WorkingSetSize,Name
$ids=@($parents | Where-Object {$_ -gt 0})
do {
    $previous=$ids.Count
    $ids=@($ids+@($tree | Where-Object {$_.ParentProcessId -in $ids} | ForEach-Object ProcessId) | Sort-Object -Unique)
} while($ids.Count -gt $previous)
$os=Get-CimInstance Win32_OperatingSystem -Property TotalVisibleMemorySize,FreePhysicalMemory
$gpu=(& nvidia-smi --query-gpu=memory.used,memory.total,utilization.gpu,utilization.decoder --format=csv,noheader,nounits) -split ', *'
[ordered]@{
    utc=[DateTime]::UtcNow.ToString('o')
    systemUsedMiB=[math]::Round(($os.TotalVisibleMemorySize-$os.FreePhysicalMemory)/1024)
    workingSetsMiB=[math]::Round((($tree | Where-Object ProcessId -in $ids | Measure-Object WorkingSetSize -Sum).Sum)/1MB)
    gpuUsedMiB=[int]$gpu[0];gpuTotalMiB=[int]$gpu[1];gpuPercent=$gpu[2];decoderPercent=$gpu[3]
} | ConvertTo-Json -Compress
