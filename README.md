# 灯海多元宇宙 - 项目说明

## 项目简介

灯海多元宇宙是一个世界观展示与社区论坛网站，包含六大区域（灯海之心、不灭的史诗、人间灯火、花与贤者、无限回响、外来的光）、角色图鉴和互动论坛。部署在 Netlify 上，后端使用 Netlify Functions + MongoDB Atlas。

**网站地址**: https://lsucs.netlify.app/

## 技术栈

- **前端**: 纯 HTML + CSS + JavaScript（无框架）
- **后端**: Netlify Functions (Node.js)
- **数据库**: MongoDB Atlas (M0 免费层)
- **部署**: Netlify

## 文件结构

```
/workspace/
├── index.html              # 主页 - 世界观展示、六大区域、角色预览
├── world.html              # 世界观详情页
├── roles.html              # 角色图鉴列表页
├── role-xunuo.html         # 徐诺角色详情
├── role-yuanshen.html       # 袁伸角色详情
├── role-qinmo.html         # 秦墨角色详情
├── role-vhs.html           # VHS Marshal角色详情
├── role-bullet.html        # 邪恶弹头角色详情
├── forum.html              # 论坛主页（繁星城）
├── forum-thread.html       # 帖子详情页
├── admin.html              # 管理后台（仅admin/owner可访问）
├── profile.html            # 用户账号管理页
├── common.css              # 公共样式（角色详情页共用）
├── starfield.js            # 星空背景特效
├── netlify.toml            # Netlify配置（路由重定向）
├── package.json            # 依赖配置（mongodb）
├── deploy.sh               # 部署脚本
└── netlify/
    └── functions/
        ├── auth.js          # 所有API（认证+论坛+管理）
        └── forum.js         # 废弃占位文件
```

## 功能模块

### 1. 世界观展示
- 宇宙起源故事、核心法则（5条）
- 六大区域介绍，每个区域有独立页面

### 2. 角色图鉴
- 5个角色详情页（邪恶弹头、VHS Marshal、秦墨、袁伸、徐诺）
- 每个角色包含背景故事、能力、EX技能等

### 3. 论坛系统（繁星城）
- 发帖、回复、点赞
- 分类筛选（6个分类）、搜索、排序（最新/最热/精华）
- 公告系统（仅owner可发布）
- 帖子管理：置顶、锁定、删除

### 4. 用户系统
- 注册、登录、密码重置
- 个人资料编辑（昵称、头像）
- 密码修改

### 5. 权限系统
| 角色 | 权限 |
|------|------|
| owner（所有者） | 全部权限 + 发布公告 + 任命管理员 |
| admin（管理员） | 删帖、置顶、锁定、封禁用户 |
| user（普通用户） | 发帖、回复、点赞、删除自己的帖子 |

### 6. 管理后台
- 统计卡片（用户总数、帖子总数、今日发帖）
- 用户管理（修改角色、封禁/解封）
- 帖子管理（置顶、删除）

## API 列表

### 认证 API
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 注册 |
| POST | /api/auth/login | 登录 |
| POST | /api/auth/reset-password | 密码重置 |
| GET | /api/auth/me | 获取当前用户 |
| POST | /api/auth/update-profile | 更新资料 |
| POST | /api/auth/change-password | 修改密码 |
| POST | /api/auth/check-availability | 检查用户名/昵称可用 |
| GET | /api/auth/user?username=xxx | 获取用户公开信息 |

### 论坛 API
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/forum/getThreads | 获取帖子列表 |
| GET | /api/forum/getThread?id=xxx | 获取帖子详情 |
| POST | /api/forum/createThread | 发帖 |
| POST | /api/forum/createReply | 回复 |
| POST | /api/forum/toggleLike | 点赞/取消 |
| GET | /api/forum/getAnnouncements | 获取公告 |
| POST | /api/forum/createAnnouncement | 发布公告（仅owner） |

### 管理 API
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/admin/getUsers | 用户列表（admin+） |
| POST | /api/admin/updateUserRole | 修改角色（仅owner） |
| POST | /api/admin/banUser | 封禁/解封（admin+） |
| DELETE | /api/admin/deleteThread?id=xxx | 删除帖子（admin+/作者） |
| POST | /api/admin/pinThread | 置顶/取消置顶（admin+） |
| POST | /api/admin/lockThread | 锁定/解锁（admin+） |

## 数据库

**MongoDB Atlas** - 数据库名: `lampsea`

集合：
- `users` - 用户（含 role、banned 字段）
- `threads` - 帖子
- `replies` - 回复
- `announcements` - 公告

## 安全特性

- 标准 JWT 认证（HS256，三段式）
- CSRF 保护（X-Requested-With 头验证）
- CORS 白名单（限制域名）
- 速率限制（登录/注册每15分钟5次，发帖每分钟10次）
- ReDoS 防护（正则转义）
- NoSQL 注入防护（类型校验）
- 密码哈希（PBKDF2，100000迭代）
- crypto.randomUUID 生成不可预测ID
- 输入验证（avatar URL格式、category白名单）

## 部署

```bash
cd /workspace && netlify deploy --prod --site lsucs --dir .
```

## 待修复/注意事项

1. **JWT Secret**: 目前使用硬编码默认值，正式环境应通过环境变量设置
2. **MongoDB URI**: 硬编码在 auth.js 中，正式环境应通过环境变量设置
3. **forum.js**: 已废弃的占位文件，保留是为了避免构建错误
4. **浏览器缓存**: 修改代码后需要强制刷新（Ctrl+Shift+R）

## MongoDB Atlas 连接信息

- 集群: Cluster0
- 用户: xieedantou_db_user
- 数据库: lampsea
- 连接字符串格式: mongodb+srv://xieedantou_db_user:xxx@cluster0.l3jjmbg.mongodb.net/lampsea
