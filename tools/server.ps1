# 냥냥 빌리지 맵 편집기 로컬 서버 (Windows PowerShell 5.1 이상, 설치 필요 없음)
# - 이 폴더를 http://127.0.0.1:<포트>/ 로 서비스 (이 PC에서만 열림)
# - POST /__save-layout : assets/map-layout.json 에 저장. 이전 파일은 layout-backups/ 에 남김
# 사용: START_EDITOR.bat 더블클릭, 또는  powershell -ExecutionPolicy Bypass -File tools\server.ps1 [포트]
param([int]$Port = 8765, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = (Get-Item (Join-Path $PSScriptRoot '..')).FullName
$mapsDir = Join-Path $root 'assets\maps'      # 맵마다 assets\maps\<id>\map-layout.json (js/maps.js 와 같은 id)
$backupDir = Join-Path $root 'layout-backups'
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json; charset=utf-8';
  '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp'; '.svg'='image/svg+xml'; '.glb'='model/gltf-binary'; '.gltf'='model/gltf+json';
  '.bin'='application/octet-stream'; '.mp3'='audio/mpeg'; '.ogg'='audio/ogg'; '.wav'='audio/wav'; '.ico'='image/x-icon'; '.txt'='text/plain; charset=utf-8'; '.md'='text/plain; charset=utf-8' }

$listener = $null
for ($p = $Port; $p -lt $Port + 20; $p++) {
  try { $listener = New-Object System.Net.HttpListener; $listener.Prefixes.Add("http://127.0.0.1:$p/"); $listener.Start(); $Port = $p; break }
  catch { $listener = $null }
}
if (-not $listener) { Write-Host "포트를 열 수 없습니다 ($Port 부터 20개 시도)."; exit 1 }
$url = "http://127.0.0.1:$Port/editor.html"
Write-Host ""
Write-Host "  냥냥 빌리지 맵 편집기  $url"
Write-Host "  폴더: $root"
Write-Host "  이 창을 닫으면 편집기가 꺼집니다. (저장은 assets\maps\<맵>\map-layout.json)"
Write-Host ""
if (-not $NoBrowser) { Start-Process $url | Out-Null }

function Send-Json($res, [int]$code, $obj) {
  $bytes = [Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Compress))
  $res.StatusCode = $code; $res.ContentType = 'application/json; charset=utf-8'; $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length); $res.OutputStream.Close()
}

while ($listener.IsListening) {
  try {
    $ctx = $listener.GetContext(); $req = $ctx.Request; $res = $ctx.Response
    $res.Headers['Cache-Control'] = 'no-store'; $res.Headers['X-Content-Type-Options'] = 'nosniff'
    $path = [Uri]::UnescapeDataString($req.Url.AbsolutePath)
    if ($req.HttpMethod -eq 'POST') {
      $origin = "http://127.0.0.1:$Port"
      if ($req.Headers['Origin'] -ne $origin) { Send-Json $res 403 @{ error = '편집기 페이지에서만 저장할 수 있어요.' }; continue }
      if ($path -ne '/__save-layout') { Send-Json $res 404 @{ error = '없는 경로' }; continue }
      $mapId = $req.QueryString['map']; if (-not $mapId) { $mapId = 'road' }
      if ($mapId -notmatch '^[a-z][a-z0-9_-]{0,30}$' -or -not (Test-Path (Join-Path $mapsDir $mapId) -PathType Container)) { Send-Json $res 400 @{ error = "모르는 맵: $mapId" }; continue }
      $layoutPath = Join-Path $mapsDir "$mapId\map-layout.json"
      $reader = New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8); $body = $reader.ReadToEnd(); $reader.Close()
      if ($body.Length -gt 4MB) { Send-Json $res 400 @{ error = '파일이 너무 커요' }; continue }
      $data = $null
      try { $data = $body | ConvertFrom-Json } catch { Send-Json $res 400 @{ error = 'JSON 형식이 아니에요' }; continue }
      if (-not $data.props -or -not $data.places) { Send-Json $res 400 @{ error = '맵 배치 형식이 아니에요' }; continue }
      New-Item -ItemType Directory -Force $backupDir | Out-Null
      if (Test-Path $layoutPath) { Copy-Item $layoutPath (Join-Path $backupDir ("map-layout-$mapId-" + (Get-Date -Format 'yyyyMMdd-HHmmss') + ".json")) }
      # 편집기가 보낸 JSON(normalizeLayout 결과, 1칸 들여쓰기)을 그대로 씀. Godot·웹 모두 같은 형식
      $tmp = $layoutPath + '.tmp'
      [IO.File]::WriteAllText($tmp, $body.Trim() + "`n", (New-Object Text.UTF8Encoding($false)))
      Move-Item $tmp $layoutPath -Force
      Send-Json $res 200 @{ ok = $true }
      Write-Host ("[{0}] 저장 → assets\maps\{1}\map-layout.json (에셋 {2}개)" -f (Get-Date -Format 'HH:mm:ss'), $mapId, @($data.props).Count)
      continue
    }
    if ($req.HttpMethod -ne 'GET' -and $req.HttpMethod -ne 'HEAD') { Send-Json $res 405 @{}; continue }
    if ($path -eq '/') { $path = '/index.html' }
    $rel = $path.TrimStart('/') -replace '/', '\'
    if ($rel -match '(^|\\)\.\.(\\|$)' -or ($rel.Split('\') | Where-Object { $_.StartsWith('.') })) { Send-Json $res 404 @{}; continue }
    $file = Join-Path $root $rel
    $ext = [IO.Path]::GetExtension($file).ToLower()
    if (-not (Test-Path $file -PathType Leaf) -or -not $types.ContainsKey($ext)) { Send-Json $res 404 @{ error = '파일 없음' }; continue }
    $bytes = [IO.File]::ReadAllBytes($file)
    $res.StatusCode = 200; $res.ContentType = $types[$ext]; $res.ContentLength64 = $bytes.Length
    if ($req.HttpMethod -eq 'GET') { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
    $res.OutputStream.Close()
  } catch {
    Write-Host ("오류: " + $_.Exception.Message)
    try { $res.StatusCode = 500; $res.OutputStream.Close() } catch {}
  }
}
