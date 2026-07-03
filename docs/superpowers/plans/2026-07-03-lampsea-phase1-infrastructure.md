# 灯海多元宇宙 - 阶段一：基础设施搭建 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭建 Next.js 14 项目基础框架，包含 MongoDB 连接、JWT 认证、玻璃态设计系统和基础布局组件。

**Architecture:** 使用 Next.js 14 App Router + TypeScript + Tailwind CSS。MongoDB 连接封装在 lib 层，JWT 认证通过 Middleware + API Routes 实现，玻璃态主题通过 CSS Variables + Tailwind 实现。

**Tech Stack:** Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion, MongoDB Node.js Driver, JWT (crypto)

---

## 文件结构总览

```
lampsea-next/
├── app/
│   ├── layout.tsx              # 根布局（星空背景 + 导航 + 页脚）
│   ├── page.tsx                # 占位首页
│   ├── globals.css             # 全局样式 + CSS 变量
│   └── api/
│       └── auth/
│           └── me/route.ts     # 测试用 API：获取当前用户
├── components/
│   ├── ui/
│   │   ├── Button.tsx          # 玻璃态按钮
│   │   └── Card.tsx            # 玻璃态卡片
│   └── layout/
│       ├── Navbar.tsx          # 导航栏
│       ├── Footer.tsx          # 页脚
│       └── StarfieldBackground.tsx  # 星空背景
├── lib/
│   ├── mongodb.ts              # MongoDB 连接封装
│   ├── auth.ts                 # JWT 认证工具
│   └── utils.ts                # 通用工具
├── types/
│   └── index.ts                # 类型定义
├── middleware.ts               # Next.js Middleware（认证）
├── next.config.js              # Next.js 配置
├── tailwind.config.ts          # Tailwind 配置
├── tsconfig.json               # TypeScript 配置
└── package.json                # 依赖
```

---

### Task 1: 初始化 Next.js 项目

**Files:**
- Create: `lampsea-next/package.json`
- Create: `lampsea-next/next.config.js`
- Create: `lampsea-next/tsconfig.json`
- Create: `lampsea-next/tailwind.config.ts`
- Create: `lampsea-next/postcss.config.js`

- [ ] **Step 1: 创建项目目录和 package.json**

```bash
mkdir -p /workspace/lampsea-next
cd /workspace/lampsea-next
```

在 `lampsea-next/package.json` 中写入：

```json
{
  "name": "lampsea-next",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.2.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "mongodb": "^6.8.0",
    "framer-motion": "^11.3.8"
  },
  "devDependencies": {
    "typescript": "^5.5.4",
    "@types/node": "^20.14.12",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "tailwindcss": "^3.4.7",
    "postcss": "^8.4.39",
    "autoprefixer": "^10.4.19"
  }
}
```

- [ ] **Step 2: 创建 next.config.js**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig
```

- [ ] **Step 3: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: 创建 tailwind.config.ts**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-deep": "var(--bg-deep)",
        "bg-surface": "var(--bg-surface)",
        "glass-bg": "var(--glass-bg)",
        "glass-border": "var(--glass-border)",
        "neon-blue": "var(--neon-blue)",
        "neon-purple": "var(--neon-purple)",
        "neon-cyan": "var(--neon-cyan)",
        "neon-gold": "var(--neon-gold)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
      },
      backdropBlur: {
        glass: "20px",
      },
      borderRadius: {
        "glass-lg": "16px",
        "glass-md": "12px",
        "glass-sm": "8px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.3)",
        "glass-hover": "0 12px 48px rgba(0, 0, 0, 0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 5: 创建 postcss.config.js**

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 6: 安装依赖**

```bash
cd /workspace/lampsea-next && npm install
```

Expected: 安装成功，node_modules 目录出现

- [ ] **Step 7: 验证项目可以启动**

```bash
cd /workspace/lampsea-next && npx next --version
```

Expected: 输出 Next.js 版本号 14.2.5

---

### Task 2: 全局样式与玻璃态主题系统

**Files:**
- Create: `lampsea-next/app/globals.css`

- [ ] **Step 1: 创建全局样式文件**

在 `lampsea-next/app/globals.css` 中写入：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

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

* {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

html,
body {
  max-width: 100vw;
  min-height: 100vh;
  overflow-x: hidden;
}

body {
  background: var(--bg-deep);
  color: var(--text-primary);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

a {
  color: inherit;
  text-decoration: none;
}

/* 玻璃态工具类 */
@layer components {
  .glass-panel {
    background: var(--glass-bg);
    backdrop-filter: blur(20px) saturate(1.5);
    -webkit-backdrop-filter: blur(20px) saturate(1.5);
    border: 1px solid var(--glass-border);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    border-radius: 16px;
  }

  .glass-panel-md {
    background: var(--glass-bg);
    backdrop-filter: blur(20px) saturate(1.5);
    -webkit-backdrop-filter: blur(20px) saturate(1.5);
    border: 1px solid var(--glass-border);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    border-radius: 12px;
  }

  .glass-panel-sm {
    background: var(--glass-bg);
    backdrop-filter: blur(20px) saturate(1.5);
    -webkit-backdrop-filter: blur(20px) saturate(1.5);
    border: 1px solid var(--glass-border);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    border-radius: 8px;
  }

  .glass-hover {
    transition: all 0.2s ease;
  }

  .glass-hover:hover {
    transform: translateY(-4px);
    border-color: rgba(255, 255, 255, 0.15);
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.4),
      0 0 20px rgba(91, 140, 255, 0.1);
  }
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-deep);
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* 选中文本颜色 */
::selection {
  background: rgba(91, 140, 255, 0.3);
  color: var(--text-primary);
}
```

---

### Task 3: 类型定义与工具库

**Files:**
- Create: `lampsea-next/types/index.ts`
- Create: `lampsea-next/lib/utils.ts`

- [ ] **Step 1: 创建类型定义文件**

在 `lampsea-next/types/index.ts` 中写入：

```typescript
export interface User {
  _id: string;
  username: string;
  nickname: string;
  avatar: string;
  role: "owner" | "admin" | "user";
  banned: boolean;
  createdAt: string;
}

export interface Thread {
  _id: string;
  title: string;
  content: string;
  category: string;
  author: string;
  authorNickname: string;
  authorAvatar: string;
  likes: string[];
  views: number;
  isPinned: boolean;
  isLocked: boolean;
  isEssence: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Reply {
  _id: string;
  threadId: string;
  content: string;
  author: string;
  authorNickname: string;
  authorAvatar: string;
  createdAt: string;
}

export interface Announcement {
  _id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
}

export interface JWTPayload {
  userId: string;
  username: string;
  iat: number;
  exp: number;
}

export const ALLOWED_CATEGORIES = [
  "灯海之心",
  "不灭的史诗",
  "人间灯火",
  "花与贤者",
  "无限回响",
  "外来的光",
] as const;

export type Category = typeof ALLOWED_CATEGORIES[number];
```

- [ ] **Step 2: 创建工具函数文件**

在 `lampsea-next/lib/utils.ts` 中写入：

```typescript
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;

  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function sanitizeString(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.trim();
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
```

---

### Task 4: MongoDB 连接封装

**Files:**
- Create: `lampsea-next/lib/mongodb.ts`

- [ ] **Step 1: 创建 MongoDB 连接封装**

在 `lampsea-next/lib/mongodb.ts` 中写入：

```typescript
import { MongoClient, Db } from "mongodb";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://xieedantou_db_user:1234567yz@cluster0.l3jjmbg.mongodb.net/lampsea?retryWrites=true&w=majority";
const MONGODB_DB = process.env.MONGODB_DB || "lampsea";

if (!MONGODB_URI) {
  throw new Error("请在环境变量中设置 MONGODB_URI");
}

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToDatabase(): Promise<{
  client: MongoClient;
  db: Db;
}> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const client = new MongoClient(MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  await client.connect();
  const db = client.db(MONGODB_DB);

  cachedClient = client;
  cachedDb = db;

  return { client, db };
}

export async function getDb(): Promise<Db> {
  const { db } = await connectToDatabase();
  return db;
}
```

---

### Task 5: JWT 认证工具

**Files:**
- Create: `lampsea-next/lib/auth.ts`

- [ ] **Step 1: 创建 JWT 认证工具**

在 `lampsea-next/lib/auth.ts` 中写入：

```typescript
import crypto from "crypto";
import { JWTPayload } from "@/types";

const JWT_SECRET =
  process.env.JWT_SECRET || "lampsea-forum-secret-key-2024-fixed-v1";
const TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 7天

function base64urlEncode(data: object): string {
  return Buffer.from(JSON.stringify(data)).toString("base64url");
}

function base64urlDecode(str: string): unknown {
  return JSON.parse(Buffer.from(str, "base64url").toString());
}

export function generateToken(userId: string, username: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload: JWTPayload = {
    userId,
    username,
    iat: now,
    exp: now + TOKEN_EXPIRY,
  };

  const encodedHeader = base64urlEncode(header);
  const encodedPayload = base64urlEncode(payload);
  const signingInput = encodedHeader + "." + encodedPayload;
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(signingInput)
    .digest("base64url");

  return signingInput + "." + signature;
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;
    const signingInput = encodedHeader + "." + encodedPayload;
    const expectedSignature = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(signingInput)
      .digest("base64url");

    if (signature !== expectedSignature) return null;

    const payload = base64urlDecode(encodedPayload) as JWTPayload;

    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha256")
    .toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, hash] = storedHash.split(":");
    const verifyHash = crypto
      .pbkdf2Sync(password, salt, 100000, 64, "sha256")
      .toString("hex");
    return hash === verifyHash;
  } catch {
    return false;
  }
}

export function generateId(): string {
  return crypto.randomUUID();
}
```

---

### Task 6: 星空背景组件

**Files:**
- Create: `lampsea-next/components/layout/StarfieldBackground.tsx`

- [ ] **Step 1: 创建星空背景组件**

在 `lampsea-next/components/layout/StarfieldBackground.tsx` 中写入：

```typescript
"use client";

import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

export default function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    const initStars = () => {
      const stars: Star[] = [];
      const count = Math.floor((canvas.width * canvas.height) / 3000);

      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 2 + 0.5,
          speed: Math.random() * 0.3 + 0.1,
          opacity: Math.random() * 0.5 + 0.3,
          twinkleSpeed: Math.random() * 0.02 + 0.01,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }

      starsRef.current = stars;
    };

    let time = 0;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.7
      );
      gradient.addColorStop(0, "#0f0f1a");
      gradient.addColorStop(1, "#0a0a0f");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const nebulaGradient = ctx.createRadialGradient(
        canvas.width * 0.2,
        canvas.height * 0.3,
        0,
        canvas.width * 0.2,
        canvas.height * 0.3,
        canvas.width * 0.4
      );
      nebulaGradient.addColorStop(0, "rgba(91, 140, 255, 0.05)");
      nebulaGradient.addColorStop(1, "rgba(91, 140, 255, 0)");
      ctx.fillStyle = nebulaGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const nebulaGradient2 = ctx.createRadialGradient(
        canvas.width * 0.8,
        canvas.height * 0.7,
        0,
        canvas.width * 0.8,
        canvas.height * 0.7,
        canvas.width * 0.35
      );
      nebulaGradient2.addColorStop(0, "rgba(168, 85, 247, 0.04)");
      nebulaGradient2.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = nebulaGradient2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const star of starsRef.current) {
        star.y += star.speed;

        if (star.y > canvas.height + 10) {
          star.y = -10;
          star.x = Math.random() * canvas.width;
        }

        const twinkle =
          Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7;
        const opacity = star.opacity * twinkle;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.fill();

        if (star.size > 1.5) {
          const glow = ctx.createRadialGradient(
            star.x,
            star.y,
            0,
            star.x,
            star.y,
            star.size * 3
          );
          glow.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.3})`);
          glow.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }
      }

      time++;
      animationRef.current = requestAnimationFrame(animate);
    };

    resizeCanvas();
    animate();

    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{ background: "#0a0a0f" }}
    />
  );
}
```

---

### Task 7: 导航栏组件

**Files:**
- Create: `lampsea-next/components/layout/Navbar.tsx`

- [ ] **Step 1: 创建导航栏组件**

在 `lampsea-next/components/layout/Navbar.tsx` 中写入：

```typescript
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "首页" },
  { href: "/world", label: "世界观" },
  { href: "/roles", label: "角色图鉴" },
  { href: "/forum", label: "繁星城" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[rgba(10,10,15,0.92)] backdrop-blur-xl shadow-lg py-3"
          : "bg-[rgba(10,10,15,0.5)] backdrop-blur-xl py-5"
      )}
      style={{
        borderBottom: "1px solid var(--glass-border)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
            style={{
              background:
                "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
            }}
          >
            ✦
          </div>
          <span className="font-semibold text-lg tracking-wide group-hover:text-neon-blue transition-colors">
            灯海多元宇宙
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm tracking-wider transition-all duration-300 relative py-1",
                  isActive
                    ? "text-white"
                    : "text-white/60 hover:text-white"
                )}
              >
                {link.label}
                {isActive && (
                  <span
                    className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, var(--neon-blue), var(--neon-purple))",
                    }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm text-white/70 hover:text-white transition-colors"
          >
            登录
          </Link>
          <Link
            href="/register"
            className="px-5 py-2 text-sm rounded-lg font-medium transition-all duration-200 hover:scale-105"
            style={{
              background:
                "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
              boxShadow: "0 4px 20px rgba(91, 140, 255, 0.3)",
            }}
          >
            注册
          </Link>
        </div>

        <button
          className="md:hidden p-2 text-white/70 hover:text-white"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="菜单"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {mobileMenuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          className="md:hidden glass-panel-md mx-4 mt-2 p-4"
          style={{ backdropFilter: "blur(20px) saturate(1.5)" }}
        >
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-3 rounded-lg text-sm transition-colors",
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="border-t border-white/10 my-2" />
            <Link
              href="/login"
              className="px-4 py-3 rounded-lg text-sm text-white/70 hover:bg-white/5 hover:text-white"
            >
              登录
            </Link>
            <Link
              href="/register"
              className="px-4 py-3 rounded-lg text-sm font-medium text-center"
              style={{
                background:
                  "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
              }}
            >
              注册
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
```

---

### Task 8: 页脚组件

**Files:**
- Create: `lampsea-next/components/layout/Footer.tsx`

- [ ] **Step 1: 创建页脚组件**

在 `lampsea-next/components/layout/Footer.tsx` 中写入：

```typescript
import Link from "next/link";

export default function Footer() {
  return (
    <footer
      className="mt-20 border-t"
      style={{ borderColor: "var(--glass-border)" }}
    >
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                style={{
                  background:
                    "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
                }}
              >
                ✦
              </div>
              <span className="font-semibold text-lg">灯海多元宇宙</span>
            </div>
            <p className="text-white/50 text-sm leading-relaxed max-w-md">
              在无垠的灯海中，每一盏灯都是一个世界。欢迎来到灯海多元宇宙，探索六大区域，结识传奇角色，在繁星城与同好交流。
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-4 text-white/80">探索</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/world"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  世界观
                </Link>
              </li>
              <li>
                <Link
                  href="/roles"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  角色图鉴
                </Link>
              </li>
              <li>
                <Link
                  href="/forum"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  繁星城
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-4 text-white/80">其他</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/login"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  登录
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  注册
                </Link>
              </li>
              <li>
                <Link
                  href="/profile"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  个人中心
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="border-t mt-10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <p className="text-sm text-white/30">
            © {new Date().getFullYear()} 灯海多元宇宙. All rights reserved.
          </p>
          <p className="text-sm text-white/30">
            愿每一盏灯，都能照亮前行的路
          </p>
        </div>
      </div>
    </footer>
  );
}
```

---

### Task 9: 基础 UI 组件 - Button & Card

**Files:**
- Create: `lampsea-next/components/ui/Button.tsx`
- Create: `lampsea-next/components/ui/Card.tsx`

- [ ] **Step 1: 创建 Button 组件**

在 `lampsea-next/components/ui/Button.tsx` 中写入：

```typescript
import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-deep)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none";

    const variants = {
      primary:
        "text-white hover:scale-105 active:scale-95 focus:ring-neon-blue/50",
      secondary:
        "bg-white/10 text-white hover:bg-white/15 border border-white/10",
      ghost: "text-white/70 hover:text-white hover:bg-white/5",
      outline:
        "border border-white/20 text-white hover:bg-white/5 hover:border-white/30",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-5 py-2.5 text-sm",
      lg: "px-7 py-3.5 text-base",
    };

    const getGradient = () => {
      if (variant !== "primary") return {};
      return {
        background:
          "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
        boxShadow: "0 4px 20px rgba(91, 140, 255, 0.3)",
      };
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        style={getGradient()}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
```

- [ ] **Step 2: 创建 Card 组件**

在 `lampsea-next/components/ui/Card.tsx` 中写入：

```typescript
import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type CardVariant = "default" | "hoverable";
type CardSize = "lg" | "md" | "sm";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  size?: CardSize;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", size = "md", children, ...props }, ref) => {
    const baseStyles = "glass-panel overflow-hidden";

    const sizeStyles = {
      lg: "rounded-glass-lg",
      md: "rounded-glass-md",
      sm: "rounded-glass-sm",
    };

    const variantStyles = {
      default: "",
      hoverable: "glass-hover cursor-pointer",
    };

    return (
      <div
        ref={ref}
        className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("px-6 py-5 border-b border-white/5", className)}
      {...props}
    >
      {children}
    </div>
  )
);

CardHeader.displayName = "CardHeader";

interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {}

const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, children, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("text-lg font-semibold text-white", className)}
      {...props}
    >
      {children}
    </h3>
  )
);

CardTitle.displayName = "CardTitle";

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("px-6 py-5", className)} {...props}>
      {children}
    </div>
  )
);

CardContent.displayName = "CardContent";

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("px-6 py-4 border-t border-white/5", className)}
      {...props}
    >
      {children}
    </div>
  )
);

CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardTitle, CardContent, CardFooter };
```

---

### Task 10: 认证 Middleware

**Files:**
- Create: `lampsea-next/middleware.ts`

- [ ] **Step 1: 创建认证 Middleware**

在 `lampsea-next/middleware.ts` 中写入：

```typescript
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  const publicPaths = [
    "/",
    "/world",
    "/roles",
    "/forum",
    "/login",
    "/register",
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/reset-password",
    "/api/auth/check-availability",
    "/api/forum",
    "/api/auth/user",
  ];

  const isPublicPath = publicPaths.some(
    (p) => pathname === p || pathname.startsWith(p + "/") || pathname.startsWith("/api/forum")
  );

  if (pathname.startsWith("/_next") || pathname.startsWith("/static") || pathname.startsWith("/favicon")) {
    return NextResponse.next();
  }

  if (!token && !isPublicPath) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (token) {
    const payload = verifyToken(token);
    if (!payload && !isPublicPath) {
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("token");
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
```

---

### Task 11: 根布局与占位首页

**Files:**
- Create: `lampsea-next/app/layout.tsx`
- Create: `lampsea-next/app/page.tsx`

- [ ] **Step 1: 创建根布局**

在 `lampsea-next/app/layout.tsx` 中写入：

```typescript
import type { Metadata } from "next";
import "./globals.css";
import StarfieldBackground from "@/components/layout/StarfieldBackground";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "灯海多元宇宙",
  description:
    "灯海多元宇宙 - 世界观展示与社区论坛。探索六大区域，结识传奇角色，在繁星城与同好交流。",
  icons: {
    icon: "https://p11-flow-imagex-sign.byteimg.com/tos-cn-i-a9rns2rl98/6de428572e5c4f0aa1d965a941aa2a40.jpg~tplv-a9rns2rl98-image.png?lk3s=8e244e95&rcl=202603291555408639EF2D640FA8DFFFB8&rrcfp=dafada99&x-expires=2090994940&x-signature=cGQBCmonW0ZkJzWy7QTmrE1Ymqc%3D",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <StarfieldBackground />
        <Navbar />
        <main className="min-h-screen pt-20">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 2: 创建占位首页**

在 `lampsea-next/app/page.tsx` 中写入：

```typescript
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

const regions = [
  {
    name: "灯海之心",
    description: "宇宙的中心，所有灯火的起源之地",
    color: "#5b8cff",
  },
  {
    name: "不灭的史诗",
    description: "英雄们的传说在此永远流传",
    color: "#fbbf24",
  },
  {
    name: "人间灯火",
    description: "平凡世界中的不平凡故事",
    color: "#22d3ee",
  },
  {
    name: "花与贤者",
    description: "智慧与魔法交织的神秘领域",
    color: "#a855f7",
  },
  {
    name: "无限回响",
    description: "平行世界的回声在此交汇",
    color: "#f472b6",
  },
  {
    name: "外来的光",
    description: "来自未知宇宙的神秘光芒",
    color: "#34d399",
  },
];

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-6">
      <section className="py-20 text-center">
        <div className="inline-block mb-6">
          <span
            className="px-4 py-2 text-xs font-medium rounded-full"
            style={{
              background: "rgba(91, 140, 255, 0.1)",
              border: "1px solid rgba(91, 140, 255, 0.2)",
              color: "var(--neon-blue)",
            }}
          >
            ✦ 欢迎来到灯海多元宇宙
          </span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
          在无垠的灯海中
          <br />
          <span
            style={{
              background:
                "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            每一盏灯都是一个世界
          </span>
        </h1>
        <p className="text-lg text-white/60 max-w-2xl mx-auto mb-10">
          探索六大区域的奥秘，结识来自不同世界的传奇角色，
          在繁星城与志同道合的旅人分享你的故事。
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/world">
            <Button size="lg">开始探索</Button>
          </Link>
          <Link href="/forum">
            <Button variant="outline" size="lg">
              进入繁星城
            </Button>
          </Link>
        </div>
      </section>

      <section className="py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">六大区域</h2>
          <p className="text-white/50">每个区域都有独特的故事等待你去发现</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {regions.map((region, index) => (
            <Card
              key={region.name}
              variant="hoverable"
              className="p-6"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center text-xl"
                style={{
                  background: `${region.color}20`,
                  border: `1px solid ${region.color}30`,
                }}
              >
                ✦
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: region.color }}>
                {region.name}
              </h3>
              <p className="text-white/60 text-sm">{region.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-16">
        <Card className="p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">准备好了吗？</h2>
          <p className="text-white/60 max-w-xl mx-auto mb-8">
            加入灯海多元宇宙，创建属于你的角色，在繁星城留下你的足迹。
          </p>
          <Link href="/register">
            <Button size="lg">立即加入</Button>
          </Link>
        </Card>
      </section>
    </div>
  );
}
```

---

### Task 12: 测试 API 路由与验证运行

**Files:**
- Create: `lampsea-next/app/api/auth/me/route.ts`

- [ ] **Step 1: 创建测试用 API - 获取当前用户**

在 `lampsea-next/app/api/auth/me/route.ts` 中写入：

```typescript
import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(request: Request) {
  try {
    const token = request.headers.get("cookie")?.match(/token=([^;]+)/)?.[1];

    if (!token) {
      return NextResponse.json(
        { error: "未登录" },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "token无效或已过期" },
        { status: 401 }
      );
    }

    const db = await getDb();
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(payload.userId) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return NextResponse.json(
        { error: "用户不存在" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      _id: user._id.toString(),
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      role: user.role,
      banned: user.banned,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error("获取用户信息失败:", error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 2: 启动开发服务器验证**

```bash
cd /workspace/lampsea-next && npm run dev
```

Expected: 开发服务器在 http://localhost:3000 启动，无报错

- [ ] **Step 3: 构建验证**

```bash
cd /workspace/lampsea-next && npm run build
```

Expected: 构建成功，无 TypeScript 错误

---

## 阶段一完成检查清单

- [ ] Next.js 14 项目初始化完成，依赖安装成功
- [ ] TypeScript + Tailwind CSS 配置完成
- [ ] 玻璃态主题 CSS 变量定义完成
- [ ] MongoDB 连接封装完成
- [ ] JWT 认证工具（生成/验证/密码哈希）完成
- [ ] 星空背景 Canvas 组件完成
- [ ] 导航栏组件（含移动端适配）完成
- [ ] 页脚组件完成
- [ ] Button 和 Card 基础 UI 组件完成
- [ ] 认证 Middleware 完成
- [ ] 根布局和占位首页完成
- [ ] 开发服务器可正常启动
- [ ] `next build` 构建成功
