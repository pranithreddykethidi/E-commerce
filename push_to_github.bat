@echo off
title Push ShopSphere to GitHub
cd /d "%~dp0"
echo ========================================================
echo   Pushing ShopSphere to:
echo   https://github.com/pranithreddykethidi/shopsphere
echo ========================================================
echo.
echo Pushing branch 'main' to GitHub...
echo (A browser popup may appear - click 'Sign in with your browser')
echo.
git push -u origin main
if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================================
    echo   SUCCESS! Project pushed to:
    echo   https://github.com/pranithreddykethidi/shopsphere
    echo ========================================================
    pause
    exit /b 0
)

echo.
echo --------------------------------------------------------
echo If the push failed due to account permissions:
echo You can paste a GitHub Personal Access Token (PAT).
echo Generate one at: https://github.com/settings/tokens (select 'repo' scope)
echo --------------------------------------------------------
set /p TOKEN="Paste GitHub Token here (or press Enter to exit): "
if not "%TOKEN%"=="" (
    echo Pushing using Personal Access Token...
    git remote set-url origin https://pranithreddykethidi:%TOKEN%@github.com/pranithreddykethidi/shopsphere.git
    git push -u origin main
    git remote set-url origin https://github.com/pranithreddykethidi/shopsphere.git
)
pause
