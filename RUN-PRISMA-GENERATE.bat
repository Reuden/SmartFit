@echo off
cd /d "%~dp0"
echo Running prisma generate...
call npx prisma generate
if %ERRORLEVEL% EQU 0 (
    echo.
    echo Done. You can start the dev server in Cursor: npm run dev
) else (
    echo.
    echo Failed. Try: close Cursor completely, run this file again, then reopen Cursor.
)
pause
