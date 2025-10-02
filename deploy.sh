#!/bin/bash

# 聲音色彩選擇器 - GitHub部署腳本
# 使用方法：./deploy.sh [您的GitHub用戶名] [儲存庫名稱]

if [ $# -ne 2 ]; then
    echo "使用方法: ./deploy.sh [GitHub用戶名] [儲存庫名稱]"
    echo "例如: ./deploy.sh yourusername auditory-color-picker"
    exit 1
fi

USERNAME=$1
REPO_NAME=$2

echo "🚀 開始部署聲音色彩選擇器到GitHub..."
echo "用戶名: $USERNAME"
echo "儲存庫名稱: $REPO_NAME"

# 檢查是否已經有遠端儲存庫
if git remote get-url origin >/dev/null 2>&1; then
    echo "✅ 遠端儲存庫已存在"
else
    echo "🔗 添加遠端儲存庫..."
    git remote add origin https://github.com/$USERNAME/$REPO_NAME.git
fi

# 確保分支名稱為main
echo "🌿 設置主分支為main..."
git branch -M main

# 推送代碼到GitHub
echo "📤 推送代碼到GitHub..."
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 部署成功！"
    echo ""
    echo "📋 下一步："
    echo "1. 前往 https://github.com/$USERNAME/$REPO_NAME"
    echo "2. 點擊 'Settings' 標籤"
    echo "3. 在左側選單點擊 'Pages'"
    echo "4. 在 'Source' 部分選擇 'Deploy from a branch'"
    echo "5. Branch選擇 'main'，Folder選擇 '/ (root)'"
    echo "6. 點擊 'Save'"
    echo ""
    echo "🌐 部署完成後，您的網站將在以下網址可用："
    echo "   https://$USERNAME.github.io/$REPO_NAME"
    echo ""
    echo "⏱️  GitHub Pages通常需要5-10分鐘來部署"
else
    echo "❌ 部署失敗，請檢查錯誤訊息"
    exit 1
fi
