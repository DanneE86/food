# Oppnar Windows-brandvagg for mobilatkomst.
# Kor via open-mobile-access-admin.bat (hogerklick -> Kor som administratore).

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
  [Security.Principal.WindowsBuiltInRole]::Administrator
)

if (-not $isAdmin) {
  Write-Host ""
  Write-Host "FEL: Du maste kora som administratore." -ForegroundColor Red
  Write-Host ""
  Write-Host "Gor sa har:"
  Write-Host "  1. Hogerklicka pa: scripts\open-mobile-access-admin.bat"
  Write-Host "  2. Valj 'Kor som administratore'"
  Write-Host ""
  Write-Host "Eller oppna PowerShell som admin och kor:"
  Write-Host "  cd $PSScriptRoot\.."
  Write-Host "  .\scripts\open-mobile-access.ps1"
  Write-Host ""
  exit 1
}

$rules = @(
  @{ Name = "Mat Backend API (3000)"; Port = 3000 },
  @{ Name = "Mat Expo Metro (8081)"; Port = 8081 },
  @{ Name = "Mat Web Dev (5173)"; Port = 5173 },
  @{ Name = "Mat Web Preview (4173)"; Port = 4173 },
  @{ Name = "Mat Production Web (8080)"; Port = 8080 }
)

$created = 0
$skipped = 0
$failed = 0

foreach ($rule in $rules) {
  $existing = Get-NetFirewallRule -DisplayName $rule.Name -ErrorAction SilentlyContinue
  if ($existing) {
    Write-Host "[OK] Finns redan: $($rule.Name)"
    $skipped++
    continue
  }

  try {
    New-NetFirewallRule `
      -DisplayName $rule.Name `
      -Direction Inbound `
      -Action Allow `
      -Protocol TCP `
      -LocalPort $rule.Port `
      -ErrorAction Stop `
      | Out-Null

    Write-Host "[OK] Skapade: $($rule.Name) (port $($rule.Port))"
    $created++
  } catch {
    Write-Host "[FEL] $($rule.Name): $($_.Exception.Message)" -ForegroundColor Red
    $failed++
  }
}

$ip = (
  Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -like "192.168.*" } |
  Select-Object -First 1
).IPAddress

Write-Host ""
Write-Host "Klart: $created nya regler, $skipped fanns redan, $failed misslyckades."
Write-Host ""
Write-Host "=== Android-app (Expo Go) ===" -ForegroundColor Green
Write-Host "  exp://${ip}:8081"
Write-Host "  API: http://${ip}:3000"
Write-Host ""
Write-Host "=== Webb (valfritt) ===" -ForegroundColor Green
Write-Host "  http://${ip}:5173"
Write-Host ""
Write-Host "Starta tjanster:"
Write-Host "  cd backend; npm run dev"
Write-Host "  cd mobile; npm start"
