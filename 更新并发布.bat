@echo off
chcp 65001 >nul
cd /d %~dp0

echo === 1/2 从飞书同步数据并下载图片 ===
call node scripts\sync.mjs
if errorlevel 1 goto fail

echo === 2/2 提交并发布到 GitHub ===
call node scripts\push-repo.mjs
if errorlevel 1 goto fail

echo.
echo 全部完成，约 1 分钟后刷新网站即可看到更新：
echo   https://zephyr-35.github.io/ValLineups/
pause
exit /b 0

:fail
echo.
echo 出错了，请把窗口里的报错复制给我。
pause
exit /b 1
