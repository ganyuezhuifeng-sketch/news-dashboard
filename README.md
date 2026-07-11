# 每日热点新闻 Dashboard

📰 自动获取每日热点新闻，实时分析热度、分类、情绪。

## 本地运行

```bash
npm install
npm start
```

浏览器打开 `http://localhost:3000`

## 一键部署

### Vercel（推荐，免费）

1. 把整个文件夹上传到 GitHub
2. 打开 [vercel.com](https://vercel.com)，用 GitHub 登录
3. 点击 **New Project** → 选择这个仓库 → **Deploy**
4. Vercel 自动识别 Node.js 项目，无需额外配置
5. 部署完成后获得 `https://xxx.vercel.app` 公开链接

### 配置 API Key（可选）

没有 API Key 也能用，自动走 RSS 中文新闻源。如果想用 NewsAPI：

1. 在 Vercel 项目设置 → Environment Variables 中添加 `NEWSAPI_KEY`
2. 重新部署

## 文件说明

| 文件 | 用途 |
|------|------|
| `index.html` | 前端页面 |
| `server.js` | 后端 API 服务 |
| `package.json` | 项目配置 |
