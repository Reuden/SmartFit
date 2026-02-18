# Оновлює PATH з реєстру (щоб бачити node/npm/pnpm після встановлення)
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")

# Якщо node все одно не знайдено (наприклад у терміналі Cursor) — додати типовий шлях Windows
$nodeDir = "C:\Program Files\nodejs"
if (-not (Get-Command node -ErrorAction SilentlyContinue) -and (Test-Path "$nodeDir\node.exe")) {
    $env:Path = "$nodeDir;" + $env:Path
}

Set-Location $PSScriptRoot\..

# Спочатку pnpm, якщо немає — npm
$cmd = Get-Command pnpm -ErrorAction SilentlyContinue
if ($cmd) {
    pnpm run dev
} else {
    npm run dev
}
