# CarpAI

一个基于 Vue 3 + Vite + TypeScript 的图生视频/文生视频小工具，支持：

- 通义万相 Wan 2.6 图生视频
- Vertex AI Veo 3.1 文生视频/参考图生成
- 小米 MiMo 智能对话 (Chat) 支持
- PWA 支持 (全屏应用体验)

## 快速开始

### 1) 安装依赖

```bash
npm ci
```

### 2) 配置环境变量

复制环境变量示例文件：

```bash
cp .env.example .env
```

根据需要填写：

- Wan：设置 `DASHSCOPE_API_KEY`
- Veo：设置 `GOOGLE_PROJECT_ID`、`GOOGLE_LOCATION`，并把服务账号 JSON 放到 `./.secrets/service-account.json`
- 网络环境无法访问 Google 时：设置 `HTTPS_PROXY`

### 3) 启动

前端：

```bash
npm run dev -- --host
```

后端：

```bash
npm run server
```

默认地址：

- 前端：http://localhost:5173/
- 后端：http://localhost:3000/

## 脚本

```bash
npm run dev
npm run build
npm run preview
npm run server
```

## 开源安全

请不要把 `.env` 或任何服务账号 JSON 提交到仓库。

## License

MIT
