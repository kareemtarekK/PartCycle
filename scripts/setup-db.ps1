# One-time setup for the project-local PostgreSQL (Windows, no Docker, no admin rights).
# Downloads the compact official PostgreSQL 17.12 Windows build (Zonky embedded jar, ~24 MB)
# into .postgres/, unpacks it, initializes a local data directory with trust auth bound to
# 127.0.0.1, starts it, and creates the "partcycle" database.

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$pgDir = Join-Path $root '.postgres'
$pgRoot = Join-Path $pgDir 'pgsql'
$jar = Join-Path $pgDir 'pg-binaries.jar'
$url = 'https://repo1.maven.org/maven2/io/zonky/test/postgres/embedded-postgres-binaries-windows-amd64/17.12.0/embedded-postgres-binaries-windows-amd64-17.12.0.jar'
$expected = 23884116

New-Item -ItemType Directory -Force -Path $pgDir | Out-Null

if (-not (Test-Path (Join-Path $pgRoot 'bin\pg_ctl.exe'))) {
  Write-Host 'Downloading PostgreSQL 17.12 binaries for Windows (~24 MB, resumable)...'
  for ($i = 1; $i -le 40; $i++) {
    $len = if (Test-Path $jar) { (Get-Item $jar).Length } else { 0 }
    if ($len -ge $expected) { break }
    & curl.exe -L -s --max-time 90 --speed-limit 8000 --speed-time 12 -C - -o $jar $url 2>$null
    Start-Sleep -Seconds 1
  }
  $len = if (Test-Path $jar) { (Get-Item $jar).Length } else { 0 }
  if ($len -ne $expected) {
    throw "Download incomplete ($len of $expected bytes). Re-run this script to resume."
  }

  Write-Host 'Extracting PostgreSQL binaries...'
  $jarx = Join-Path $pgDir 'jarx'
  $stage = Join-Path $pgDir 'stage'
  Remove-Item $jarx, $stage, $pgRoot -Recurse -Force -ErrorAction SilentlyContinue
  New-Item -ItemType Directory -Force -Path $jarx, $stage | Out-Null

  & tar.exe -xf $jar -C $jarx
  $archive = Get-ChildItem $jarx -Recurse -Filter '*.txz' | Select-Object -First 1
  if (-not $archive) { throw 'No .txz archive found inside the downloaded jar.' }

  # The archive is .txz. Windows' built-in tar often lacks xz support, so fall back to Python.
  & tar.exe -xf $archive.FullName -C $stage 2>$null
  $bin = Get-ChildItem $stage -Recurse -Filter 'pg_ctl.exe' -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $bin) {
    $py = Get-Command python -ErrorAction SilentlyContinue
    if (-not $py) { $py = Get-Command py -ErrorAction SilentlyContinue }
    if (-not $py) {
      throw 'Could not unpack the .txz archive: install Python 3 or an xz-capable tar, then re-run.'
    }
    & $py.Source -c "import sys, tarfile; t = tarfile.open(sys.argv[1], 'r:xz'); t.extractall(sys.argv[2]); t.close()" $archive.FullName $stage
    $bin = Get-ChildItem $stage -Recurse -Filter 'pg_ctl.exe' -ErrorAction SilentlyContinue | Select-Object -First 1
  }
  if (-not $bin) { throw 'Extraction failed: pg_ctl.exe was not found.' }

  $extractedRoot = Split-Path -Parent (Split-Path -Parent $bin.FullName)
  if ($extractedRoot -ne $stage) {
    Move-Item $extractedRoot $pgRoot
  } else {
    Move-Item $stage $pgRoot
  }
  Remove-Item $jarx -Recurse -Force -ErrorAction SilentlyContinue
  Write-Host 'PostgreSQL binaries are ready.'
}

Write-Host 'Initializing and starting local PostgreSQL...'
& node (Join-Path $PSScriptRoot 'pg.mjs') ensure
if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL setup failed.' }

Write-Host ''
Write-Host 'Done. Next: npm run db:init && npm run seed && npm run dev'
