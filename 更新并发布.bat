@echo off
chcp 65001 >nul
cd /d %~dp0

echo === 1/2 从飞书同步数据 ===
node scripts\sync.mjs
if errorlevel 1 goto fail

echo === 2/2 发布到 GitHub ===
node scripts\push-repo.mjs
if errorlevel 1 goto fail

echo.
echo 完成，约 1 分钟后刷新网站即可看到更新。
pause
exit /b 0

:fail
echo.
echo 出错了，请把上面的报错复制给我。
pause
exit /b 1
