@echo off
cd /d "%~dp0"
set CLOUDFLARE_ACCOUNT_ID=55749f3d482d44aca1454fb5ba88cd62
if exist "node_modules\.cache\wrangler\pages.json" del /f /q "node_modules\.cache\wrangler\pages.json"

echo ====================================================================
echo   HAPPY SHAMBALA - Deploying Web App to Live Site
echo   Target: https://music.happyshambala.org (happyshambala.pages.dev)
echo   Required Cloudflare Account ID: 55749f3d482d44aca1454fb5ba88cd62
echo   (Use the Cloudflare login that owns domain happyshambala.org)
echo ====================================================================
echo.

call npx --yes wrangler pages deploy "dist" --project-name=happyshambala --branch=main --commit-dirty=true
if errorlevel 1 (
    echo.
    echo Switching Cloudflare account...
    echo Please log into Cloudflare in your browser using the email that owns
    echo happyshambala.org / shambala-music R2 bucket, then click "Allow"...
    call npx --yes wrangler logout >nul 2>&1
    call npx --yes wrangler login
    if errorlevel 1 (
        echo Login cancelled or timed out.
        pause
        exit /b 1
    )
    call npx --yes wrangler pages deploy "dist" --project-name=happyshambala --branch=main --commit-dirty=true
)

echo.
echo ====================================================================
echo   Deployment finished! Check https://music.happyshambala.org
echo ====================================================================
pause
