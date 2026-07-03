#!/bin/bash
# 灯海多元宇宙 - Netlify 部署脚本

echo "========================================"
echo "  灯海多元宇宙 - 一键部署到 Netlify"
echo "========================================"
echo ""

# 检查 netlify CLI
if ! command -v netlify &> /dev/null; then
    echo "正在安装 Netlify CLI..."
    npm install -g netlify-cli
fi

# 检查是否已登录
if ! netlify status &> /dev/null; then
    echo "请先登录 Netlify:"
    netlify login
fi

# 部署到已有站点
echo ""
echo "正在部署到站点 clever-parfait-7402a9..."
netlify deploy --prod --site clever-parfait-7402a9 --dir .

echo ""
echo "========================================"
echo "  部署完成！"
echo "  网站地址: https://clever-parfait-7402a9.netlify.app"
echo "========================================"
