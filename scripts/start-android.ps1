# Startar Mat Android-app (Expo) och visar anslutningsinfo.

$ip = (
  Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -like "192.168.*" } |
  Select-Object -First 1
).IPAddress

Write-Host ""
Write-Host "=== Mat Android ===" -ForegroundColor Green
Write-Host ""
Write-Host "1. Backend måste köra:  cd backend; npm run dev"
Write-Host "2. Öppna Expo Go på Android"
Write-Host "3. Skanna QR i terminalen ELLER ange manuellt:"
Write-Host ""
Write-Host "   exp://${ip}:8081" -ForegroundColor Cyan
Write-Host ""
Write-Host "API: http://${ip}:3000"
Write-Host ""

Set-Location $PSScriptRoot\..
Set-Location mobile
npm start
