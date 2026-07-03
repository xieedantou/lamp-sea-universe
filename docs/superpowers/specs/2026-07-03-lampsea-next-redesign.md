# 灯海多元宇宙 - Next.js 改造升级设计文档

**日期**: 2026-07-03
**状态**: 待审核
**版本**: v1.0

---

## 1. 项目概述

### 1.1 背景
灯海多元宇宙是一个世界观展示与社区论坛网站，当前使用纯 HTML + CSS + JavaScript + Netlify Functions + MongoDB Atlas 技术栈。随着功能增加和用户体验要求提升，需要进行架构升级和视觉改造。

### 1.2 改造目标
- **技术架构升级**: 从原生 HTML/JS 迁移到 Next.js 14 全栈框架
- **视觉设计升级**: 采用现代极简玻璃态（Glassmorphism）风格
- **性能体验升级**: 优化首屏加载、动画流畅度、感知性能

### 1.3 改造范围
完整迁移所有现有功能模块：
- 世界观展示（首页、世界观详情、六大区域）
- 角色图鉴（角色列表 + 5个角色详情页）
- 论坛系统（繁星城：发帖、回复、点赞、分类、搜索、排序）
- 用户系统（注册、登录、资料编辑、密码管理）
- 管理后台（用户管理、帖子管理、统计）
- 权限系统（owner / admin / user 三级）

### 1.4 不在本次范围
- 新增大型功能模块
- 数据库结构变更
- 第三方服务集成

---

## 2. 技术架构设计

### 2.1 技术栈

| 层级 | 技术选型 | 说明 |
|------|----------|------|
| 前端框架 | Next.js 14 (App Router) + React 18 | SSR/SSG/CSR 混合渲染 |
| 语言 | TypeScript | 类型安全 |
| 样式 | Tailwind CSS + CSS Variables | 玻璃态主题系统 |
| 动画 | Framer Motion | 页面过渡 + 微交互 |
| 数据请求 | SWR (or React Query) | 客户端数据缓存 |
| 后端 | Next.js API Routes | 替代 Netlify Functions |
| 数据库 | MongoDB Atlas | 保持不变，数据无缝迁移 |
| 认证 | JWT (HS256) | 沿用现有逻辑 |
| 部署平台 | Vercel（推荐）或 Netlify | Next.js 原生优化部署 |

### 2.2 目录结构

```
lampsea-next/
├── app/
│   ├── layout.tsx                 # 根布局（导航 + 页脚 + 全局Provider）
│   ├── page.tsx                   # 首页
│   ├── world/
│   │   ├── page.tsx               # 世界观总览
│   │   └── [region]/page.tsx      # 六大区域详情
│   ├── roles/
│   │   ├── page.tsx               # 角色列表
│   │   └── [slug]/page.tsx        # 角色详情
│   ├── forum/
│   │   ├── page.tsx               # 论坛首页
│   │   └── [id]/page.tsx          # 帖子详情
│   ├── profile/
│   │   └── page.tsx               # 个人中心
│   ├── admin/
│   │   └── page.tsx               # 管理后台
│   ├── login/
│   │   └── page.tsx               # 登录页
│   ├── register/
│   │   └── page.tsx               # 注册页
│   └── api/
│       ├── auth/                  # 认证相关 API
│       ├── forum/                 # 论坛相关 API
│       └── admin/                 # 管理相关 API
├── components/
│   ├── ui/                        # 基础 UI 组件
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Skeleton.tsx
│   │   └── ...
│   ├── layout/                    # 布局组件
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── StarfieldBackground.tsx
│   ├── world/                     # 世界观组件
│   ├── roles/                     # 角色组件
│   ├── forum/                     # 论坛组件
│   └── admin/                     # 管理后台组件
├── lib/
│   ├── mongodb.ts                 # MongoDB 连接封装
│   ├── auth.ts                    # JWT 认证工具
│   ├── utils.ts                   # 通用工具函数
│   └── constants.ts               # 常量定义
├── hooks/                         # 自定义 React Hooks
├── types/                         # TypeScript 类型定义
├── styles/
│   └── globals.css                # 全局样式 + CSS 变量
├── public/                        # 静态资源
└── next.config.js                 # Next.js 配置
```

### 2.3 渲染策略

| 页面/模块 | 渲染方式 | 原因 |
|----------|----------|------|
| 首页 | SSG | 内容稳定，首屏速度优先 |
| 世界观总览/详情 | SSG | 内容稳定，SEO 重要 |
| 角色列表/详情 | SSG | 内容稳定，SEO 重要 |
| 论坛列表 | SSR + SWR | 需要实时性 + SEO |
| 帖子详情 | SSR + SWR | 需要实时性 + SEO |
| 登录/注册 | CSR | 纯客户端交互 |
| 个人中心 | CSR | 私有数据，用户相关 |
| 管理后台 | CSR | 权限控制，管理员专用 |

### 2.4 数据迁移策略

- **数据库不变**: 继续使用现有的 MongoDB Atlas 集群和 `lampsea` 数据库
- **集合结构不变**: users / threads / replies / announcements 集合保持原样
- **认证兼容**: 沿用现有的 JWT 生成/验证逻辑（HS256，PBKDF2 密码哈希），确保用户无需重新登录
- **API 兼容**: 新 API Routes 保持与旧 API 相同的请求/响应格式，便于逐步切换

---

## 3. 视觉设计系统

### 3.1 设计语言
- **风格**: 现代极简玻璃态（Glassmorphism）
- **关键词**: 深空、玻璃、霓虹、悬浮、未来感
- **整体感觉**: 悬浮在星海中的玻璃面板，光线折射般的层次感

### 3.2 色彩系统

```css
:root {
  /* 深空底色 */
  --bg-deep: #0a0a0f;
  --bg-surface: #0f0f17;

  /* 玻璃态表面 */
  --glass-bg: rgba(20, 20, 35, 0.45);
  --glass-border: rgba(255, 255, 255, 0.08);
  --glass-highlight: rgba(255, 255, 255, 0.03);

  /* 霓虹主色 */
  --neon-blue: #5b8cff;
  --neon-purple: #a855f7;
  --neon-cyan: #22d3ee;
  --neon-gold: #fbbf24;

  /* 文字层级 */
  --text-primary: rgba(255, 255, 255, 0.92);
  --text-secondary: rgba(255, 255, 255, 0.6);
  --text-muted: rgba(255, 255, 255, 0.35);
}
```

### 3.3 玻璃态组件规范

| 属性 | 值 |
|------|----|
| 背景模糊 | `backdrop-filter: blur(20px) saturate(1.5)` |
| 边框 | `1px solid rgba(255, 255, 255, 0.08)` |
| 阴影 | `0 8px 32px rgba(0, 0, 0, 0.3)` |
| 大卡片圆角 | 16px |
| 中卡片圆角 | 12px |
| 小元素圆角 | 8px |
| Hover 效果 | 上移 4px + 边框亮度提升 + 霓虹光晕 |

### 3.4 排版系统

| 层级 | 字号 | 字重 | 用途 |
|------|------|------|------|
| H1 | 2.5rem (40px) | 700 | 页面大标题 |
| H2 | 1.75rem (28px) | 600 | 区块标题 |
| H3 | 1.25rem (20px) | 600 | 卡片标题 |
| Body-L | 1rem (16px) | 400 | 正文 |
| Body-M | 0.875rem (14px) | 400 | 辅助文字 |
| Caption | 0.75rem (12px) | 400 | 标签、时间 |

字体：系统默认无衬线字体栈（-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif）

### 3.5 动效系统

| 动效类型 | 时长 | 缓动函数 | 说明 |
|----------|------|----------|------|
| 页面进入 | 300ms | ease-out | 淡入 + 上移 8px |
| 页面过渡 | 200ms | ease-in-out | 交叉淡入淡出 |
| 卡片悬浮 | 200ms | ease | 上移 4px + 阴影加深 |
| 按钮点击 | 150ms | ease-out | 缩放 0.97 + 回弹 |
| 模态框进入 | 250ms | cubic-bezier(0.4, 0, 0.2, 1) | 缩放 + 淡入 |
| 星空背景 | 持续 | linear | 缓慢流动粒子效果 |

---

## 4. 性能优化方案

### 4.1 首屏加载优化

1. **混合渲染策略**
   - 静态内容（世界观、角色）使用 SSG，构建时生成 HTML
   - 动态内容（论坛）使用 SSR，首屏有内容
   - 用户相关页面使用 CSR，减小服务器压力

2. **图片优化**
   - 使用 Next.js `<Image>` 组件
   - 自动格式转换（WebP / AVIF）
   - 懒加载 + 模糊占位（blur data URL）
   - 响应式图片，按设备像素比加载

3. **代码分割**
   - 按路由自动代码分割（Next.js 内置）
   - 大型组件动态导入（`next/dynamic`）
   - 第三方库按需引入，避免全量打包

### 4.2 动画流畅度优化

1. **GPU 加速**
   - 只动画 `transform` 和 `opacity` 属性
   - 避免动画中修改 `width / height / top / left`
   - 合理使用 `will-change` 提示浏览器

2. **滚动性能**
   - 长列表使用虚拟滚动（论坛帖子列表）
   - 滚动事件防抖/节流
   - Intersection Observer 替代 scroll 监听

3. **感知性能**
   - 骨架屏（Skeleton）替代空白加载
   - 页面过渡动画掩盖加载时间
   - 优先渲染可视区域内容

### 4.3 缓存策略

| 资源类型 | 缓存方式 | 缓存时间 |
|----------|----------|----------|
| 静态资源（JS/CSS/图片） | 强缓存（Content Hash） | immutable / 1年 |
| SSG 页面 | SWR + Cache-Control | 1小时 + 后台重新验证 |
| SSR 页面 | Cache-Control | 按需（60s 或不缓存） |
| API 数据 | SWR 客户端缓存 | 按需（5s - 5min） |
| 数据库查询 | MongoDB 索引优化 | - |

---

## 5. 功能模块迁移清单

### 5.1 世界观展示模块
- [ ] 首页（六大区域展示 + 角色预览 + 星空背景）
- [ ] 世界观详情页（宇宙起源、核心法则）
- [ ] 六大区域页面（灯海之心、不灭的史诗、人间灯火、花与贤者、无限回响、外来的光）

### 5.2 角色图鉴模块
- [ ] 角色列表页
- [ ] 徐诺角色详情页
- [ ] 袁伸角色详情页
- [ ] 秦墨角色详情页
- [ ] VHS Marshal 角色详情页
- [ ] 邪恶弹头角色详情页

### 5.3 论坛系统模块
- [ ] 论坛首页（帖子列表 + 分类筛选 + 搜索 + 排序）
- [ ] 帖子详情页（正文 + 回复列表 + 点赞）
- [ ] 发帖功能
- [ ] 回复功能
- [ ] 点赞/取消点赞
- [ ] 公告系统
- [ ] 帖子管理（置顶、锁定、删除）

### 5.4 用户系统模块
- [ ] 用户注册
- [ ] 用户登录
- [ ] 密码重置
- [ ] 个人资料查看/编辑
- [ ] 密码修改
- [ ] 用户名/昵称可用性检查

### 5.5 权限系统模块
- [ ] owner（所有者）：全部权限 + 发布公告 + 任命管理员
- [ ] admin（管理员）：删帖、置顶、锁定、封禁用户
- [ ] user（普通用户）：发帖、回复、点赞、删除自己的帖子

### 5.6 管理后台模块
- [ ] 统计卡片（用户总数、帖子总数、今日发帖）
- [ ] 用户管理（修改角色、封禁/解封）
- [ ] 帖子管理（置顶、删除）

---

## 6. API 设计

### 6.1 认证 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/api/auth/register` | 注册 | 公开 |
| POST | `/api/auth/login` | 登录 | 公开 |
| POST | `/api/auth/reset-password` | 密码重置 | 公开 |
| GET | `/api/auth/me` | 获取当前用户 | 已登录 |
| POST | `/api/auth/update-profile` | 更新资料 | 已登录 |
| POST | `/api/auth/change-password` | 修改密码 | 已登录 |
| POST | `/api/auth/check-availability` | 检查用户名/昵称可用 | 公开 |
| GET | `/api/auth/user?username=xxx` | 获取用户公开信息 | 公开 |

### 6.2 论坛 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/forum/threads` | 获取帖子列表 | 公开 |
| GET | `/api/forum/threads/:id` | 获取帖子详情 | 公开 |
| POST | `/api/forum/threads` | 发帖 | 已登录 |
| POST | `/api/forum/threads/:id/replies` | 回复 | 已登录 |
| POST | `/api/forum/threads/:id/like` | 点赞/取消 | 已登录 |
| GET | `/api/forum/announcements` | 获取公告 | 公开 |
| POST | `/api/forum/announcements` | 发布公告 | owner |

### 6.3 管理 API

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/admin/users` | 用户列表 | admin+ |
| POST | `/api/admin/users/:id/role` | 修改角色 | owner |
| POST | `/api/admin/users/:id/ban` | 封禁/解封 | admin+ |
| DELETE | `/api/admin/threads/:id` | 删除帖子 | admin+ / 作者 |
| POST | `/api/admin/threads/:id/pin` | 置顶/取消 | admin+ |
| POST | `/api/admin/threads/:id/lock` | 锁定/解锁 | admin+ |

---

## 7. 安全特性

- **JWT 认证**: HS256 签名，7天有效期，HttpOnly Cookie 存储
- **CSRF 保护**: 双重提交 Cookie 模式
- **CORS**: 域名白名单限制
- **速率限制**: 登录/注册 15分钟5次，发帖 1分钟10次
- **密码哈希**: PBKDF2，100000 次迭代
- **输入验证**: 类型校验、长度限制、白名单验证
- **NoSQL 注入防护**: 参数化查询 + 类型校验
- **XSS 防护**: React 自动转义 + 输出净化
- **安全响应头**: Next.js 内置 + 额外配置

---

## 8. 实施路线图

### 阶段一：基础设施搭建
- 初始化 Next.js 14 项目（App Router + TypeScript + Tailwind CSS）
- 配置 MongoDB 连接
- 实现 JWT 认证系统（Middleware + API Routes）
- 搭建基础布局组件（导航栏、页脚、星空背景）
- 建立玻璃态设计系统（CSS 变量 + 基础 UI 组件）

**交付物**: 可运行的 Next.js 项目框架，有导航、页脚、玻璃态风格

---

### 阶段二：世界观展示模块
- 迁移首页（六大区域展示 + 角色预览）
- 迁移世界观详情页
- 迁移角色列表页
- 迁移 5 个角色详情页
- 应用玻璃态视觉风格 + 动效

**交付物**: 世界观 + 角色图鉴完整可用，SSG 静态生成

---

### 阶段三：论坛系统
- 迁移论坛首页（帖子列表 + 分类筛选 + 搜索 + 排序）
- 迁移帖子详情页（正文 + 回复 + 点赞）
- 实现发帖、回复、点赞功能
- 实现公告系统
- 实现帖子管理（置顶、锁定、删除）

**交付物**: 论坛系统完整可用，SSR 渲染

---

### 阶段四：用户系统 + 管理后台
- 迁移注册、登录、密码重置
- 迁移个人资料页
- 迁移管理后台（统计卡片、用户管理、帖子管理）
- 完善权限系统

**交付物**: 用户系统 + 管理后台完整可用

---

### 阶段五：优化与上线
- 性能优化（Lighthouse 跑分 90+）
- 动效打磨 + 细节优化
- 全面测试（功能测试 + 兼容性测试）
- 部署上线 + 域名切换
- 旧项目下线

**交付物**: 全新灯海多元宇宙网站正式上线

---

## 9. 风险与应对

| 风险 | 影响 | 概率 | 应对措施 |
|------|------|------|----------|
| 现有功能遗漏 | 高 | 中 | 逐一对照现有功能清单，完成后进行完整回归测试 |
| 数据迁移问题 | 高 | 低 | 数据库保持不变，无需迁移；只迁移代码 |
| 认证不兼容 | 高 | 低 | 严格沿用现有 JWT 逻辑和密码哈希算法 |
| 性能不达标 | 中 | 中 | 每阶段进行性能检测，提前优化 |
| 部署平台限制 | 中 | 低 | Vercel 和 Netlify 都支持 Next.js，可随时切换 |

---

## 10. 成功标准

- [ ] 所有现有功能完整迁移，无功能缺失
- [ ] Lighthouse 性能评分 ≥ 90
- [ ] 首屏加载时间 < 2s（4G 网络）
- [ ] 页面过渡动画流畅，无明显卡顿
- [ ] 移动端适配良好，响应式布局完整
- [ ] 所有 API 正常工作，数据与旧系统一致
- [ ] 用户无需重新注册/登录，平滑过渡
