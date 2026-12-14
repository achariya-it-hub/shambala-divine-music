@echo off
cd /d "%~dp0"
echo ========================================================
echo   HAPPY SHAMBALA - Deploying Web App to Live Site
echo   Target: https://music.happyshambala.org (happyshambala)
echo ========================================================
echo.
call npx --yes wrangler whoami >nul 2>&1
if errorlevel 1 (
    echo Opening Cloudflare browser login - please click "Allow"...
    call npx --yes wrangler login
    if errorlevel 1 (
        echo Login cancelled or timed out.
        pause
        exit /b 1
    )
)
echo.
echo Pushing dist folder (23 Playlists + 605 Songs) to Cloudflare Pages...
call npx --yes wrangler pages deploy "dist" --project-name=happyshambala --branch=main --commit-dirty=true
echo.
echo ========================================================
echo   Deployment finished! Check https://music.happyshambala.org
echo ========================================================
pause
