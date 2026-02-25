# 色彩敏感度挑战 (Color Sensitivity Challenge)

这是一个面向艺术生的专业色彩辨识网页游戏，挑战玩家在极其相似的色块中找出差异。

## 功能特点
- 动态难度：色差随得分增加而减小。
- 响应式设计：支持手机和电脑。
- 专家报告：游戏结束后生成详细的视觉分析报告。
- 实时反馈：显示得分、用时及色彩差异分析。

## 本地开发

1. 安装依赖：
   ```bash
   npm install
   ```

2. 启动开发服务器：
   ```bash
   npm run dev
   ```

## 部署到 GitHub & Vercel

### 1. 推送到 GitHub
1. 在 GitHub 上创建一个新仓库。
2. 在本地项目根目录运行：
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <你的仓库URL>
   git push -u origin main
   ```

### 2. 部署到 Vercel
1. 登录 [Vercel](https://vercel.com/)。
2. 点击 **Import Project**。
3. 选择你的 GitHub 仓库。
4. Vercel 会自动识别 Vite 配置。
5. 点击 **Deploy**。

## 技术栈
- React 19
- Vite
- Tailwind CSS
- Motion (动画)
- Lucide React (图标)
- Canvas Confetti (特效)
