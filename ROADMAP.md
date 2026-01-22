# 开源与工程化 Roadmap（不改前端外观）

本文件记录把本项目从“能用”提升到“可开源、可维护、可部署”的改造计划与执行顺序。

## 目标与约束

- 目标：开源后，陌生贡献者可以在 15 分钟内跑起来；维护者能快速定位问题并扩展模型。
- 约束：不改动前端外观（UI 视觉与交互保持一致），但允许改内部实现与接口契约（尽量兼容）。
- 安全：任何密钥、凭据、私有资源链接不进入仓库历史。

## 里程碑

### M0：开源基础（已开始）

- 加入 `.gitignore`，默认忽略 `.env` 与服务账号 JSON
- 提供 `.env.example`
- 补齐开源文档：README / LICENSE / CONTRIBUTING / CODE_OF_CONDUCT / SECURITY
- 加入基础 CI：安装依赖 + build

验收：
- 新 clone 仓库后，按 README 可以启动前后端
- CI 在 PR 上自动跑通 `npm run build`

### M1：后端分层（优先）

目的：降低 `server/index.ts` 复杂度，使新增模型/参数不需要改一个超长文件。

改造：
- `server/config.ts`：集中读取与校验环境变量，生成运行时 config
- `server/http/googleAxios.ts`：Google 请求专用 axios（代理/超时配置）
- `server/services/veo.ts`：封装 Veo 请求、轮询、响应解析（`predictLongRunning` + `fetchPredictOperation`）
- `server/services/wan.ts`：封装 Wan 请求与响应解析
- `server/routes/*`：路由层只做参数读取、调用 service、统一返回格式

验收：
- 现有前端不改动即可正常生成 Wan/Veo
- `/api/health` 输出配置状态

### M2：任务持久化（建议）

目的：刷新页面/重启后端不丢任务记录，便于排障与复现。

方案（从轻到重）：
- 轻量：本地 JSON 文件（需处理并发写入）
- 推荐：SQLite（任务表 + 生成结果表）

改造：
- 返回真正的 `task_id`（UUID）
- 保存：prompt、model、duration、seed、创建时间、状态、错误、输出地址
- 提供接口：查询任务状态、分页列出任务

验收：
- 重启后端后依然能查到历史任务与状态
- 前端展示逻辑不变（仅数据源变可靠）

### M3：API 规范化（建议）

目的：前端不需要适配多种返回形态，错误更可读、更可定位。

改造：
- 统一返回结构：`{ ok, data, error }` 或 `{ data, message, code }`（选一种并全局一致）
- 错误码规范：参数错误/上游错误/超时/权限不足/网络不可达等
- 增加 OpenAPI（可选）：方便他人集成与调试

验收：
- 前端报错能显示更明确原因
- 文档描述清晰，curl 可复现

### M4：安全与稳定性（建议）

目的：开源后更抗滥用、更稳定。

改造：
- 限流、body size 限制、超时、重试策略（仅对幂等/安全请求重试）
- 输入校验：prompt 长度、duration 合法值、img base64 限制
- 代理策略明确化：仅 Google 请求走代理（Wan 不走）

验收：
- 不会被大请求轻易打挂
- 错误提示清晰且不会泄漏敏感信息

### M5：发布与部署（可选但加分）

改造：
- Dockerfile / docker-compose，一键启动
- Nginx/Caddy 示例配置（`/api` 反代到后端）
- Release + Changelog

## 执行顺序（建议）

1. M1 后端分层
2. M3 API 规范化（与 M1 结合推进）
3. M2 任务持久化
4. M4 安全与稳定性
5. M5 部署与发布

## 风险清单（必须关注）

- 服务账号 JSON 一旦进过 Git 历史，即使后来删除也存在泄漏风险，需要轮换密钥并清理历史。
- 代理与网络环境差异会导致 Google API 调用失败，需要明确文档与自检输出。

