# Зупиніть dev-сервер (Ctrl+C), потім запустіть цей скрипт.
# Він перегенерує Prisma Client після змін у schema.prisma.
$env:Path = "C:\Program Files\nodejs;" + $env:Path
Set-Location $PSScriptRoot\..

Write-Host "Running prisma generate..."
npx prisma generate
if ($LASTEXITCODE -eq 0) {
    Write-Host "Done. You can start the dev server again (npm run dev or pnpm dev)."
} else {
    Write-Host "If you see EPERM: stop the dev server (Ctrl+C), then run this script again."
}
