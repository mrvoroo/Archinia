# Create a copy of the project without any Supabase code or files (for a new repo).
# Run: powershell -ExecutionPolicy Bypass -File .\no-supabase-export\create-no-supabase-copy.ps1
# Or with auto-overwrite: powershell -ExecutionPolicy Bypass -File .\no-supabase-export\create-no-supabase-copy.ps1 -Force

param([switch]$Force)

$ErrorActionPreference = "Stop"
$ExportDir = $PSScriptRoot
$ProjectRoot = Split-Path $ExportDir -Parent
$StubsDir = Join-Path $ExportDir "stubs"

$DestName = "Archinia-NoSupabase"
$DestRoot = Join-Path (Split-Path $ProjectRoot -Parent) $DestName

if (Test-Path $DestRoot) {
    if (-not $Force) {
        Write-Host "Folder already exists: $DestRoot" -ForegroundColor Yellow
        $overwrite = Read-Host "Overwrite? (y/n)"
        if ($overwrite -ne "y") { exit 0 }
    }
    try { Remove-Item $DestRoot -Recurse -Force } catch { Write-Host "Could not remove existing folder (files in use). Using: $DestRoot" -ForegroundColor Yellow }
}

Write-Host "Copying project to: $DestRoot" -ForegroundColor Cyan

$exclude = @("node_modules", ".git", "supabase", "no-supabase-export", ".next")
Get-ChildItem $ProjectRoot -Force | Where-Object { $exclude -notcontains $_.Name } | ForEach-Object {
    $dest = Join-Path $DestRoot $_.Name
    if ($_.PSIsContainer) {
        Copy-Item $_.FullName $dest -Recurse -Force
    } else {
        Copy-Item $_.FullName $dest -Force
    }
}

foreach ($dir in @("frontend\node_modules", "frontend\.next")) {
    $d = Join-Path $DestRoot $dir
    if (Test-Path $d) {
        Remove-Item $d -Recurse -Force
        Write-Host "Removed from copy: $dir" -ForegroundColor Gray
    }
}

$docsToRemove = @(
    "docs\NEXT-STEPS-AFTER-SCHEMA.md",
    "docs\SUPABASE-RENDER-SETUP.md",
    "docs\SUPABASE-RLS-AND-POLICIES.md"
)
foreach ($doc in $docsToRemove) {
    $path = Join-Path $DestRoot $doc
    if (Test-Path $path) {
        Remove-Item $path -Force
        Write-Host "Removed doc: $doc" -ForegroundColor Gray
    }
}

$libDest = Join-Path $DestRoot "frontend\src\lib"
Copy-Item (Join-Path $StubsDir "supabase.ts") (Join-Path $LibDest "supabase.ts") -Force
Copy-Item (Join-Path $StubsDir "supabase-auth.ts") (Join-Path $LibDest "supabase-auth.ts") -Force
Copy-Item (Join-Path $StubsDir "supabase-db.ts") (Join-Path $LibDest "supabase-db.ts") -Force
Write-Host "Replaced frontend/src/lib with no-Supabase stubs." -ForegroundColor Green

$envExample = Join-Path $DestRoot "frontend\.env.local.example"
Set-Content $envExample -Value "# No Supabase. For local login use admin@local.dev / admin`nNEXT_PUBLIC_APP_URL=http://localhost:3000" -Encoding UTF8
Write-Host "Updated .env.local.example" -ForegroundColor Green

$pkgPath = Join-Path $DestRoot "frontend\package.json"
$pkg = Get-Content $pkgPath -Raw | ConvertFrom-Json
if ($pkg.dependencies.PSObject.Properties["@supabase/supabase-js"]) {
    $pkg.dependencies.PSObject.Properties.Remove("@supabase/supabase-js")
    $pkg | ConvertTo-Json -Depth 10 | Set-Content $pkgPath -Encoding UTF8
    Write-Host "Removed @supabase/supabase-js from package.json" -ForegroundColor Green
}

Copy-Item (Join-Path $ExportDir "README-NO-SUPABASE.md") (Join-Path $DestRoot "README-NO-SUPABASE.md") -Force
Write-Host "Added README-NO-SUPABASE.md" -ForegroundColor Green

Write-Host ""
Write-Host "Done. Copy is at: $DestRoot" -ForegroundColor Green
Write-Host "Next: cd frontend, npm install, npm run dev" -ForegroundColor Cyan
