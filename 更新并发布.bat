@echo off
chcp 65001 >nul
cd /d %~dp0

echo === 1/3 同步飞书数据 ===
call npm run sync
if errorlevel 1 goto fail

echo === 2/3 构建站点 ===
call npm run build
if errorlevel 1 goto fail

echo === 3/3 提交并推送 ===
git add -A
git commit -m "update lineups %date% %time%"
if errorlevel 1 goto nocommits
git push
if errorlevel 1 goto fail

echo.
echo 已更新并推送，稍等 1-2 分钟网站自动刷新。
pause
exit /b 0

:nocommits
echo 没有新的改动需要提交（数据未变化）。
pause
exit /b 0

:fail
echo.
echo 同步或构建失败，请把窗口里的红字截图。
pause
exit /b 1
