# 🏗️ CarpAI 技术架构与设计草案 (v1.0)

## 1. 核心架构决策 (Core Architecture)

### 1.1 前后端分离架构
- **后端 (Server)**: 作为核心 "Agent Brain"，即使没有前端也能独立运行。
    - **技术栈**: Node.js + TypeScript + Express (未来可迁移至 Hono 以支持 Edge)。
    - **通信**: RESTful API + Server-Sent Events (SSE) 用于流式 AI 响应。
    - **定位**: 本地服务 (Localhost Server)，随应用启动。
- **前端 (Client)**: 纯 UI 呈现层。
    - **技术栈**: Vue 3 + TypeScript + TailwindCSS + Naive UI。
    - **定位**: 用户交互界面，通过 HTTP 调用后端能力。

### 1.2 数据存储方案 (Double Database Strategy)
为了兼顾“关系型数据管理”和“AI 语义检索”，采用双数据库策略：
- **关系型数据库 (Relational DB)**: **SQLite**
    - **用途**: 存储项目列表、任务 (To-Do)、系统配置、结构化文档 (GDD 章节)。
    - **ORM**: Prisma (类型安全，迁移方便)。
    - **文件位置**: `storage/carp.db` (易于备份和随项目迁移)。
- **向量数据库 (Vector DB)**: **LanceDB**
    - **用途**: 存储长期记忆、对话历史 Embedding、文档知识库。
    - **理由**: 零配置、高性能、存储在本地文件系统 (`storage/memory.lance`)。

---

## 2. 🧠 共享记忆系统设计 (Shared Memory System)

### 2.1 数据流
1.  **感知 (Ingestion)**:
    - 监听所有对话。
    - 后台异步触发 "Summary Agent"，提取对话中的 [关键事实] 和 [用户决策]。
    - 写入 LanceDB。
2.  **检索 (Retrieval)**:
    - 新对话开始时，检索 LanceDB 中 Top-K 相关记忆。
    - 将相关记忆注入 System Prompt。
3.  **遗忘与管理**:
    - 前端提供 "大脑皮层" 面板，用户可查看并删除错误的记忆。

### 2.2 数据模型 (Schema)
**MemoryEntry (LanceDB)**
```typescript
{
  id: string;          // uuid
  content: string;     // "主角不仅是剑士，还会使用火球术"
  vector: number[];    // Embedding
  tags: string[];      // ["character", "skill"]
  confidence: number;  // AI 对此记忆的置信度
  createdAt: number;
}
```

---

## 3. 📂 目录结构规范
```text
/
├── server/                 # 后端 (独立)
│   ├── src/
│   │   ├── controllers/    # API 处理
│   │   ├── services/       # 业务逻辑 (MemoryService, LLMService)
│   │   ├── database/       # DB 连接 (Prisma + LanceDB)
│   │   └── agents/         # 各类 Agent (Planner, Coder, Reviewer)
│   ├── prisma/             # SQLite Schema
│   └── package.json
├── src/                    # 前端 (主要 UI)
│   ├── api/                # API 客户端
│   ├── components/         # UI 组件
│   └── views/              # 页面
└── storage/                # 用户数据 (GitIgnored)
    ├── carp.db             # SQLite
    └── memory.lance/       # Vector DB
```

## 4. 📅 近期开发计划 (Next Steps)
1.  **初始化后端**: 建立 server 目录，配置 Express + TS。
2.  **集成数据库**: 初始化 Prisma (SQLite) 和 LanceDB。
3.  **实现记忆 API**: `/api/memory/add`, `/api/memory/query`。
4.  **改造 Chat 界面**: 前端对接新 API。
