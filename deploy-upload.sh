#!/bin/bash

# ============================================
# 博客前端项目 Docker 部署文件上传脚本
# 使用方法: ./deploy-upload.sh [服务器地址]
# 示例: ./deploy-upload.sh root@192.168.1.100
# ============================================

set -e

# 配置项
SERVER_USER="${1%%@*}"
SERVER_HOST="${1#*@}"
REMOTE_PATH="/opt/blogspring-vue"

# 默认值
if [[ "$1" != *"@"* ]]; then
    echo "使用默认配置: root@8.138.19.74"
    SERVER_USER="root"
    SERVER_HOST="8.138.19.74"
fi

echo "============================================"
echo "博客前端项目 Docker 部署文件上传"
echo "============================================"
echo "服务器: ${SERVER_USER}@${SERVER_HOST}"
echo "目标路径: ${REMOTE_PATH}"
echo ""

# 1. 检查 dist 目录是否存在，不存在则构建
if [ ! -d "dist" ]; then
    echo "未找到 dist 目录，开始构建..."
    npm run build
fi

if [ ! -d "dist" ]; then
    echo "错误: 构建失败，未生成 dist 目录"
    exit 1
fi
echo "✓ 找到 dist 目录"

# 2. 创建服务器目录
echo ""
echo "创建服务器目录..."
ssh "${SERVER_USER}@${SERVER_HOST}" "mkdir -p ${REMOTE_PATH}/docker ${REMOTE_PATH}/dist"

# 3. 上传文件
echo ""
echo "上传文件..."

# 上传 docker 目录
echo "  - 上传 docker/ 目录..."
scp docker/Dockerfile.prod \
    docker/nginx.conf \
    "${SERVER_USER}@${SERVER_HOST}:${REMOTE_PATH}/docker/"

# 上传 dist 目录
echo "  - 上传 dist/ 目录..."
scp -r dist/* "${SERVER_USER}@${SERVER_HOST}:${REMOTE_PATH}/dist/"

echo ""
echo "============================================"
echo "✓ 上传完成!"
echo "============================================"
echo ""

# 询问是否执行部署
echo "请选择部署操作:"
echo "  1) 重新构建并重启前端 (推荐)"
echo "  2) 不执行部署"
echo ""
read -p "请输入选项 [1-2]: " choice

case $choice in
    1)
        echo ""
        echo "正在重新构建并重启前端..."
        ssh "${SERVER_USER}@${SERVER_HOST}" "cd /opt/blogspring/docker && docker compose -f docker-compose.prod.yml build frontend && docker compose -f docker-compose.prod.yml up -d frontend"
        echo "✓ 前端部署完成!"
        ;;
    2)
        echo ""
        echo "已跳过部署。手动部署命令:"
        echo "  ssh ${SERVER_USER}@${SERVER_HOST}"
        echo "  cd /opt/blogspring/docker"
        echo "  docker compose -f docker-compose.prod.yml build frontend"
        echo "  docker compose -f docker-compose.prod.yml up -d frontend"
        ;;
    *)
        echo "无效选项，已跳过部署"
        ;;
esac
echo ""