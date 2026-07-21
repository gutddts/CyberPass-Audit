# 🔐 CyberPass Audit — 企业密码安全审计系统

> **企业级密码安全审计平台** — 实时密码强度分析、批量审计、合规检查（NIST/CIS/PCI DSS），帮助企业发现弱口令风险，提升整体密码安全水位。

[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Tech Stack](https://img.shields.io/badge/Stack-React%20%2B%20Express-blue)

---

## 📋 项目概述

CyberPass Audit 是一个企业密码安全审计平台，提供单个密码强度检测和批量审计功能，支持 NIST SP 800-63、CIS 密码策略和 PCI DSS v4.0 多套合规标准检查，帮助企业识别弱口令、泄露密码和不合规配置。

### 适用场景

- ✅ 企业密码安全自查与整改
- ✅ 等保 / 合规审计密码部分检查
- ✅ 员工密码安全教育与评估
- ✅ 安全团队日常安全检查

---

## ✨ 功能特性

### 🔍 密码强度分析
| 分析维度 | 说明 |
|---------|------|
| **熵值计算** | 基于字符集大小和长度的信息熵计算 |
| **模式检测** | 识别顺序字符（"1234"）、键盘模式（"qwerty"）、重复字符、日期等 |
| **碰撞检测** | 内置 600+ 常见泄露密码数据库 |
| **评分系统** | 0-100 分，综合长度、字符多样性、模式惩罚等因素 |

### 📊 评分体系
| 分数区间 | 等级 | 颜色 |
|---------|------|------|
| 0-20 | 非常弱 🔴 | 红色 |
| 21-40 | 弱 🟠 | 橙色 |
| 41-60 | 一般 🟡 | 黄色 |
| 61-80 | 强 🟢 | 绿色 |
| 81-100 | 非常强 🟣 | 紫色 |

### 📋 合规检查
| 标准 | 覆盖内容 |
|------|---------|
| **NIST SP 800-63B** | 长度≥8、允许所有 ASCII、无组成规则、碰撞检查 |
| **CIS 密码策略** | 长度≥8、复杂度要求、密码历史 |
| **PCI DSS v4.0** | 长度≥7、复杂度、90天更换、无默认密码 |

### 👥 企业管理
- 用户管理（添加、编辑、删除）
- 批量密码审计（CSV / 文本粘贴）
- 审计历史追踪与详情查看
- 组织级统计数据

---

## 🏗️ 技术架构

```
┌──────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)               │
│  ┌──────────┐ ┌─────────┐ ┌──────────┐ ┌────────────┐  │
│  │ Dashboard│ │  Audit  │ │Compliance│ │ Users/     │  │
│  │  Page    │ │  Page   │ │  Page    │ │ History    │  │
│  └────┬─────┘ └────┬────┘ └────┬─────┘ └──────┬─────┘  │
│       └────────────┴───────────┴───────────────┘         │
│  ┌──────────────────────────────────────────────────┐    │
│  │ Components: PasswordInput, StrengthMeter,         │    │
│  │ PasswordDetails, BulkAuditTable, StatCard, ...    │    │
│  └──────────────────────────────────────────────────┘    │
│  ┌──────────────────┐ ┌──────────────┐ ┌────────────┐   │
│  │  Axios API Client│ │  Recharts    │ │  AuthCtx   │   │
│  └────────┬─────────┘ └──────────────┘ └────────────┘   │
└───────────┼──────────────────────────────────────────────┘
            │ HTTP / JSON (JWT Auth)
┌───────────┼──────────────────────────────────────────────┐
│           │         Backend (Express + TypeScript)        │
│  ┌────────┴────────┐ ┌──────────────────────────────┐   │
│  │  Auth Middleware│ │  API Routes                  │   │
│  │  (JWT + bcrypt) │ │  /auth, /audit, /users,      │   │
│  └─────────────────┘ │  /compliance                  │   │
│                      └──────────────┬─────────────────┘   │
│  ┌──────────────────────────────────┼──────────────────┐  │
│  │         Analysis Services        │                   │  │
│  │  ┌────────────────┐ ┌──────────────────────────┐   │  │
│  │  │PasswordAnalyzer│ │ ComplianceChecker         │   │  │
│  │  │熵/模式/碰撞    │ │ NIST / CIS / PCI DSS     │   │  │
│  │  └────────────────┘ └──────────────────────────┘   │  │
│  │  ┌────────────────┐                                │  │
│  │  │ BreachService  │  600+ 常见泄露密码数据库       │  │
│  │  └────────────────┘                                │  │
│  └────────────────────────────────────────────────────┘  │
│  ┌──────────────────┐                                    │
│  │  better-sqlite3  │  SQLite 数据库                     │
│  └──────────────────┘                                    │
└──────────────────────────────────────────────────────────┘
```

---

## 🛠️ 技术栈

### 后端
| 技术 | 用途 |
|------|------|
| **Node.js + Express** | Web 框架 |
| **TypeScript** | 类型安全 |
| **better-sqlite3** | 数据库 |
| **jsonwebtoken + bcryptjs** | JWT 认证与密码哈希 |
| **Zod** | 请求验证 |
| **Helmet** | 安全头 |

### 前端
| 技术 | 用途 |
|------|------|
| **React 18 + TypeScript** | UI 框架 |
| **Vite** | 构建工具 |
| **Tailwind CSS** | 样式系统（暗色主题） |
| **Recharts** | 数据可视化 |
| **Axios** | HTTP 客户端 |
| **React Hot Toast** | 通知提示 |

---

## 🚀 快速开始

### 前置条件
- Node.js 18+
- npm 或 yarn

### 安装与启动

```bash
# 1. 安装后端依赖
cd backend
npm install

# 2. 配置环境变量（可选）
# 创建 backend/.env 文件:
# PORT=3001
# JWT_SECRET=your-secret-key

# 3. 启动后端
npm run dev
# 后端运行在 http://localhost:3001

# 4. 另开终端，安装前端依赖
cd frontend
npm install

# 5. 启动前端
npm run dev
# 前端运行在 http://localhost:5173
```

### 初始化管理员账号

```bash
curl -X POST http://localhost:3001/api/auth/seed-admin
```

默认账号：`admin@cyberpass.local` / `Admin123!`

---

## 📁 项目结构

```
CyberPass/
├── backend/                    # Express 后端
│   ├── src/
│   │   ├── routes/            # API 路由
│   │   │   ├── auth.ts        # 认证
│   │   │   ├── audit.ts       # 密码审计
│   │   │   ├── users.ts       # 用户管理
│   │   │   └── compliance.ts  # 合规检查
│   │   ├── services/          # 业务服务
│   │   │   ├── password-analyzer.ts  # 密码分析引擎
│   │   │   ├── breach-service.ts     # 碰撞检测
│   │   │   ├── common-passwords.ts   # 600+ 泄露密码库
│   │   │   └── compliance-checker.ts # 合规检查器
│   │   ├── middleware/        # 中间件
│   │   │   ├── auth.ts        # JWT 验证
│   │   │   └── validation.ts  # 请求验证
│   │   ├── database.ts        # 数据库
│   │   ├── config.ts          # 配置
│   │   └── index.ts           # 入口
│   ├── package.json
│   └── tsconfig.json
├── frontend/                   # React 前端
│   ├── src/
│   │   ├── api/               # API 接口
│   │   ├── components/        # 组件
│   │   ├── pages/             # 页面
│   │   ├── hooks/             # Hooks
│   │   └── types/             # TypeScript 类型
│   └── package.json
└── README.md
```

---

## 📄 API 文档

### 认证
| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册用户 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户 |

### 密码审计
| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/api/audit/check` | 分析单个密码 |
| POST | `/api/audit/bulk` | 批量密码分析 |
| GET | `/api/audit/history` | 审计历史列表 |
| GET | `/api/audit/history/:id` | 审计详情 |
| DELETE | `/api/audit/history/:id` | 删除审计记录 |
| GET | `/api/audit/stats` | 审计统计 |

### 用户管理
| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/api/users` | 用户列表 |
| POST | `/api/users` | 创建用户 |
| PUT | `/api/users/:id` | 更新用户 |
| DELETE | `/api/users/:id` | 删除用户 |

### 合规检查
| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/api/compliance/check` | 检查单个合规标准 |
| POST | `/api/compliance/check-all` | 检查所有合规标准 |
| POST | `/api/compliance/report` | 生成合规报告 |

---

## 📊 评分方法论

评分基于以下维度综合计算（0-100 分）：

| 维度 | 分值 | 说明 |
|------|------|------|
| **密码长度** | 最高 25 分 | 越长得分越高 |
| **字符多样性** | 最高 25 分 | 大小写、数字、特殊字符使用情况 |
| **信息熵** | 最高 30 分 | log₂(字符集大小^长度) |
| **模式惩罚** | 最高 -20 分 | 顺序字符、重复、键盘模式、常见密码 |

---

## ⚠️ 法律声明

> **本工具仅适用于：**
> - 已获得书面授权的安全评估
> - 自身系统的安全自查
> - 安全技术学习与研究
>
> **禁止**用于未授权的密码破解或任何违法活动。

---

## 📄 许可

本项目采用 MIT 许可证。
