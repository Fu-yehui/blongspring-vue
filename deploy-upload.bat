@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: ============================================
:: 博客前端项目 Docker 部署文件上传脚本 (Windows)
:: 使用方法: deploy-upload.bat [用户名@服务器地址]
:: 示例: deploy-upload.bat root@192.168.1.100
:: 需要: 已安装 OpenSSH 或使用 Git Bash
:: ============================================

set "SERVER=%~1"
if "%SERVER%"=="" (
    echo 使用默认配置: root@8.138.19.74
    set "SERVER=root@8.138.19.74"
)

for /f "tokens=1,2 delims=@" %%a in ("%SERVER%") do (
    set "SERVER_USER=%%a"
    set "SERVER_HOST=%%b"
)

set "REMOTE_PATH=/opt/blogspring-vue"

echo ============================================
echo 博客前端项目 Docker 部署文件上传
echo ============================================
echo 服务器: %SERVER_USER%@%SERVER_HOST%
echo 目标路径: %REMOTE_PATH%
echo.

:: 检查 dist 目录
if not exist "dist" (
    echo 未找到 dist 目录，开始构建...
    call npm run build
)

if not exist "dist" (
    echo 错误: 构建失败，未生成 dist 目录
    exit /b 1
)
echo √ 找到 dist 目录

:: 创建服务器目录
echo.
echo 创建服务器目录...
ssh %SERVER_USER%@%SERVER_HOST% "mkdir -p %REMOTE_PATH%/docker %REMOTE_PATH%/dist"

:: 上传文件
echo.
echo 上传文件...

echo   - 上传 docker/ 目录...
scp docker\Dockerfile.prod docker\nginx.conf %SERVER_USER%@%SERVER_HOST%:%REMOTE_PATH%/docker/

echo   - 上传 dist/ 目录...
scp -r dist\* %SERVER_USER%@%SERVER_HOST%:%REMOTE_PATH%/dist/

echo.
echo ============================================
echo √ 上传完成!
echo ============================================
echo.

:: 询问是否执行部署
echo 请选择部署操作:
echo   1) 重新构建并重启前端 (推荐)
echo   2) 不执行部署
echo.
set /p choice="请输入选项 [1-2]: "

if "%choice%"=="1" (
    echo.
    echo 正在重新构建并重启前端...
    ssh %SERVER_USER%@%SERVER_HOST% "cd /opt/blogspring/docker && docker compose -f docker-compose.prod.yml build frontend && docker compose -f docker-compose.prod.yml up -d frontend"
    echo √ 前端部署完成!
    goto end
)
if "%choice%"=="2" (
    echo.
    echo 已跳过部署。手动部署命令:
    echo   ssh %SERVER_USER%@%SERVER_HOST%
    echo   cd /opt/blogspring/docker
    echo   docker compose -f docker-compose.prod.yml build frontend
    echo   docker compose -f docker-compose.prod.yml up -d frontend
    goto end
)
echo 无效选项，已跳过部署

:end
echo.
pause