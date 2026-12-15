# NERJ — Facebook пост PNG экспорт (headless Microsoft Edge, суулгах зүйлгүй)
# Ажиллуулах:  powershell -ExecutionPolicy Bypass -File tools\export_posts.ps1
# Үр дүн:      marketing\posts\*.png
param(
  [string]$Size = "1350"   # "1080" эсвэл "1350"
)
$root   = Split-Path -Parent $PSScriptRoot
$site   = Join-Path $root "site"
$outDir = Join-Path $root "marketing\posts"
New-Item -ItemType Directory -Force $outDir | Out-Null

$edge = @(
  "$env:ProgramFiles (x86)\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { Write-Error "Microsoft Edge олдсонгүй"; exit 1 }

# Local web server (fonts/images need http, not file://)
$port = 5199
$server = Start-Process python -ArgumentList "-m","http.server",$port,"--directory","`"$site`"" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 2

# template | PRODUCT CODE  (edit this list for your weekly posts)
$jobs = @(
  "spot|H01", "spot|H02", "spot|H03",
  "cad|H02", "cad|H01",
  "ab|H02",
  "proc|C01", "proc|C02",
  "spot|C03",
  "soon|T01", "soon|T02", "soon|T03",
  "menu|H01"
)
try {
  foreach ($j in $jobs) {
    $t, $p = $j.Split("|")
    $png = Join-Path $outDir "$p-$t-$Size.png"   # file starts with the product code
    $url = "http://localhost:$port/fb/templates.html?t=$t&p=$p&s=$Size&clean=1"
    & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
      --window-size=1080,$Size --virtual-time-budget=4000 --screenshot="$png" $url 2>$null | Out-Null
    Write-Host "ok  $png"
  }
} finally {
  Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
}
