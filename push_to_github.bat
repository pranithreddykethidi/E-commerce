@echo off
title Push ShopSphere to GitHub
cd /d "%~dp0"
echo ========================================================
echo   Pushing ShopSphere to:
echo   https://github.com/pranithreddykethidi/shopsphere
echo ========================================================
echo.
git branch -M main
git push -u origin main
echo.
pause
