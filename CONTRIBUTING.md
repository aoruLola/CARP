# 贡献指南

## 开发环境

- Node.js 20+
- npm 9+

## 开发流程

1. Fork 并创建分支
2. 本地安装依赖：`npm ci`
3. 启动：`npm run dev -- --host` + `npm run server`
4. 提交前确保：`npm run build`

## 提交规范

- PR 描述包含：动机、改动点、验证方式
- 不要提交任何密钥（`.env`、服务账号 JSON、DashScope Key 等）
