# Recreates the folder links (junctions) the video projects share. Run once after cloning,
# after `npm install` in ERP-Agent-Blueprint\_video_V03. Usage: powershell -File setup_links.ps1
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$e = Join-Path $root 'ERP-Agent-Blueprint'
$links = @(
  @('_video_FL\bin', '_video_V03\bin'), @('_video_FL\node_modules', '_video_V03\node_modules'), @('_video_FL\whisper.cpp', '_video_V03\whisper.cpp'),
  @('_video_FL\public\vo', '_video_FL\vo'), @('_video_FL\public\vo_short', '_video_FL\vo_short'),
  @('_video_V03\public\oncam', '_video_V03\work\oncam'), @('_video_V03\public\vo', '_video_V03\vo'),
  @('_video_V05\bin', '_video_V03\bin'), @('_video_V05\node_modules', '_video_V03\node_modules'), @('_video_V05\whisper.cpp', '_video_V03\whisper.cpp'),
  @('_video_V05\public\oncam', '_video_V05\work\oncam'), @('_video_V05\public\vo', '_video_V05\vo'),
  @('_video_V10\bin', '_video_V03\bin'), @('_video_V10\node_modules', '_video_V03\node_modules'), @('_video_V10\whisper.cpp', '_video_V03\whisper.cpp'),
  @('_video_V10\public\oncam', '_video_V10\work\oncam'), @('_video_V10\public\vo', '_video_V10\vo')
)
foreach ($l in $links) {
  $link = Join-Path $e $l[0]; $target = Join-Path $e $l[1]
  New-Item -ItemType Directory -Force $target | Out-Null
  if (-not (Test-Path $link)) { New-Item -ItemType Junction -Path $link -Target $target | Out-Null; "linked $($l[0])" }
}
$p = Join-Path $root 'YouTube-Claude-Code-SCM\_production\video'
foreach ($n in 'bin', 'node_modules') {
  $link = Join-Path $p $n
  if (-not (Test-Path $link)) { New-Item -ItemType Junction -Path $link -Target (Join-Path $e "_video_V03\$n") | Out-Null; "linked _production\video\$n" }
}
