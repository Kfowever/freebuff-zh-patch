@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Freebuff 汉化助手 - 安装 / 更新
set "SETUP=%~dp0translation\FreebuffZhSetup.ps1"
if not exist "%SETUP%" set "SETUP=%~dp0FreebuffZhSetup.ps1"
if not exist "%SETUP%" (
    echo 安装文件不完整，请先完整解压压缩包。
    set "RESULT=2"
    goto :finish
)
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%SETUP%" -Action Install -Interactive -ConsoleProgress %*
set "RESULT=%ERRORLEVEL%"
:finish
echo.
if "%RESULT%"=="0" (
    echo 操作完成。
) else (
    echo 操作未完成，请查看上方中文说明。
)
if /I not "%FREEBUFF_ZH_NO_PAUSE%"=="1" (
    echo 按任意键关闭本窗口。
    pause >nul
)
exit /b %RESULT%
