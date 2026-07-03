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
