const crypto = require('crypto');
const { MongoClient, ObjectId } = require('mongodb');

// ===== 速率限制器 =====
const rateLimits = {};
function checkRateLimit(key, maxRequests, windowMs) {
    const now = Date.now();
    if (!rateLimits[key]) rateLimits[key] = { count: 0, startTime: now };
    const entry = rateLimits[key];
    if (now - entry.startTime > windowMs) {
        entry.count = 0;
        entry.startTime = now;
    }
    entry.count++;
    return entry.count <= maxRequests;
}

// ===== 输入净化 =====
function sanitizeString(val) {
    if (typeof val !== 'string') return '';
    return val;
}

// ===== ReDoS 防护 =====
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ===== 分类白名单 =====
const ALLOWED_CATEGORIES = ['灯海之心', '不灭的史诗', '人间灯火', '花与贤者', '无限回响', '外来的光'];

// ===== CORS 域名白名单 =====
const ALLOWED_ORIGINS = ['clever-parfait-7402a9.netlify.app', 'localhost', '127.0.0.1'];

function resolveOrigin(event) {
    const origin = event.headers.origin || event.headers.referer || '';
    try {
        const url = new URL(origin);
        const host = url.hostname;
        // 精确匹配白名单域名
        if (ALLOWED_ORIGINS.includes(host)) {
            // 对于 localhost/127.0.0.1，保留协议+host+port
            if (host === 'localhost' || host === '127.0.0.1') {
                return url.protocol + '//' + url.host;
            }
            return 'https://' + host;
        }
    } catch {}
    return null;
}

// ===== MongoDB 配置 =====
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://xieedantou_db_user:1234567yz@cluster0.l3jjmbg.mongodb.net/lampsea?retryWrites=true&w=majority';
let cachedDb = null;
let cachedClient = null;

async function connect() {
    if (cachedDb) return cachedDb;
    const client = new MongoClient(MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
    });
    await client.connect();
    cachedClient = client;
    cachedDb = client.db('lampsea');
    return cachedDb;
}

function findInArray(arr, key, value) {
    return arr.find(item => item[key] === value);
}

// ===== JWT 配置 =====
const JWT_SECRET = process.env.JWT_SECRET || 'lampsea-forum-secret-key-2024-fixed-v1';

function base64urlEncode(data) {
    return Buffer.from(JSON.stringify(data)).toString('base64url');
}

function base64urlDecode(str) {
    return JSON.parse(Buffer.from(str, 'base64url').toString());
}

function generateToken(userId, username) {
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = { userId, username, iat: now, exp: now + 7 * 24 * 60 * 60 };

    const encodedHeader = base64urlEncode(header);
    const encodedPayload = base64urlEncode(payload);
    const signingInput = encodedHeader + '.' + encodedPayload;
    const signature = crypto.createHmac('sha256', JWT_SECRET).update(signingInput).digest('base64url');

    return signingInput + '.' + signature;
}

function verifyToken(token) {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;

        const [encodedHeader, encodedPayload, signature] = parts;
        const signingInput = encodedHeader + '.' + encodedPayload;
        const expected = crypto.createHmac('sha256', JWT_SECRET).update(signingInput).digest('base64url');

        if (signature !== expected) return null;

        const header = base64urlDecode(encodedHeader);
        if (header.alg !== 'HS256' || header.typ !== 'JWT') return null;

        const payload = base64urlDecode(encodedPayload);
        const now = Math.floor(Date.now() / 1000);
        if (!payload.exp || payload.exp < now) return null;

        return { userId: payload.userId, username: payload.username };
    } catch { return null; }
}

// ===== 密码哈希（异步，100000 迭代） =====
function hashPassword(password, salt) {
    return new Promise((resolve, reject) => {
        crypto.pbkdf2(password, salt, 100000, 64, 'sha512', (err, derivedKey) => {
            if (err) reject(err);
            else resolve(derivedKey.toString('hex'));
        });
    });
}

function getUser(event) {
    const auth = (event.headers.authorization || event.headers.Authorization || '').replace('Bearer ', '');
    if (!auth) return null;
    return verifyToken(auth);
}

async function getUserWithRole(event) {
    const authUser = getUser(event);
    if (!authUser) return null;
    const db = await connect();
    const user = await db.collection('users').findOne(
        { _id: authUser.userId },
        { projection: { passwordHash: 0, salt: 0 } }
    );
    if (!user) return null;
    return { ...authUser, role: user.role || 'user', nickname: user.nickname, avatar: user.avatar || '' };
}

function requireRole(user, minRole) {
    const roles = { user: 0, admin: 1, owner: 2 };
    if (!user) return false;
    return (roles[user.role] || 0) >= (roles[minRole] || 0);
}

function buildHeaders(event) {
    const origin = resolveOrigin(event);
    const headers = {
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Content-Type': 'application/json'
    };
    if (origin) {
        headers['Access-Control-Allow-Origin'] = origin;
    }
    return headers;
}

function response(data, status, event) {
    return { statusCode: status, headers: buildHeaders(event), body: JSON.stringify(data) };
}

function error(msg, status, event) {
    return response({ error: msg }, status, event);
}

function safeError(e, defaultMsg, event) {
    if (process.env.NODE_ENV !== 'production') {
        return error(defaultMsg + ': ' + e.message, 500, event);
    }
    return error(defaultMsg, 500, event);
}

// ===== 注册 =====
exports.register = async (event) => {
    try {
        // 速率限制
        const ip = event.headers.clientip || (event.requestContext && event.requestContext.sourceIp) || 'unknown';
        if (!checkRateLimit(ip, 5, 15 * 60 * 1000)) {
            return error('请求过于频繁，请稍后再试', 429, event);
        }

        const data = JSON.parse(event.body);
        const username = sanitizeString(data.username);
        const password = sanitizeString(data.password);
        const nickname = sanitizeString(data.nickname);

        if (!username || !password) return error('用户名和密码不能为空', 400, event);
        if (username.length < 2 || username.length > 20) return error('用户名长度为2-20个字符', 400, event);
        if (password.length < 6 || password.length > 50) return error('密码长度为6-50个字符', 400, event);
        if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(username)) return error('用户名只能包含字母、数字、下划线和中文', 400, event);

        const db = await connect();

        // 检查用户名（精确匹配）
        const existingUsername = await db.collection('users').findOne({ username });
        if (existingUsername) return error('用户名已被注册', 400, event);

        // 检查昵称（精确匹配）
        const nick = (nickname || username).trim().substring(0, 30);
        if (nick !== username) {
            const existingNick = await db.collection('users').findOne({ nickname: nick });
            if (existingNick) return error('该昵称已被使用，请换一个', 400, event);
        }

        const salt = crypto.randomBytes(16).toString('hex');
        const userId = 'u_' + crypto.randomUUID().replace(/-/g, '').substring(0, 16);

        const passwordHash = await hashPassword(password, salt);

        const user = {
            _id: userId,
            username,
            passwordHash,
            salt,
            nickname: nick,
            avatar: '',
            role: 'user',
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };

        await db.collection('users').insertOne(user);

        const token = generateToken(userId, username);

        return response({
            message: '注册成功',
            token,
            user: { userId, username, nickname: user.nickname, avatar: '', role: user.role || 'user' }
        }, 201, event);
    } catch (e) {
        return safeError(e, '注册失败', event);
    }
};

// ===== 登录 =====
exports.login = async (event) => {
    try {
        // 速率限制
        const ip = event.headers.clientip || (event.requestContext && event.requestContext.sourceIp) || 'unknown';
        if (!checkRateLimit(ip, 5, 15 * 60 * 1000)) {
            return error('请求过于频繁，请稍后再试', 429, event);
        }

        const data = JSON.parse(event.body);
        const username = sanitizeString(data.username);
        const password = sanitizeString(data.password);

        if (!username || !password) return error('用户名和密码不能为空', 400, event);

        const db = await connect();
        const user = await db.collection('users').findOne({ username });
        if (!user) return error('用户名或密码错误', 400, event);

        const hash = await hashPassword(password, user.salt);
        if (hash !== user.passwordHash) return error('用户名或密码错误', 400, event);

        if (user.banned) return error('账号已被封禁，请联系管理员', 403, event);

        await db.collection('users').updateOne(
            { _id: user._id },
            { $set: { lastLogin: new Date().toISOString() } }
        );

        const token = generateToken(user._id, user.username);

        return response({
            message: '登录成功',
            token,
            user: { userId: user._id, username: user.username, nickname: user.nickname, avatar: user.avatar || '', role: user.role || 'user' }
        }, 200, event);
    } catch (e) {
        return safeError(e, '登录失败', event);
    }
};

// ===== 密码重置 =====
exports.resetPassword = async (event) => {
    try {
        const data = JSON.parse(event.body);
        const username = sanitizeString(data.username);
        const newPassword = sanitizeString(data.newPassword);

        if (!username || !newPassword) return error('用户名和新密码不能为空', 400, event);
        if (newPassword.length < 6 || newPassword.length > 50) return error('新密码长度为6-50个字符', 400, event);

        const db = await connect();
        const user = await db.collection('users').findOne({ username });
        if (!user) return error('用户名不存在', 400, event);

        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHash = await hashPassword(newPassword, salt);
        await db.collection('users').updateOne(
            { _id: user._id },
            { $set: { salt, passwordHash } }
        );

        return response({ message: '密码重置成功，请使用新密码登录' }, 200, event);
    } catch (e) {
        return safeError(e, '密码重置失败', event);
    }
};

// ===== 获取当前用户信息 =====
exports.getMe = async (event) => {
    try {
        const authUser = getUser(event);
        if (!authUser) return error('未登录', 401, event);

        const db = await connect();
        const user = await db.collection('users').findOne(
            { _id: authUser.userId },
            { projection: { passwordHash: 0, salt: 0 } }
        );
        if (!user) return error('用户不存在', 404, event);

        return response({
            user: { userId: user._id, username: user.username, nickname: user.nickname, avatar: user.avatar || '', role: user.role || 'user', createdAt: user.createdAt, lastLogin: user.lastLogin }
        }, 200, event);
    } catch (e) {
        return safeError(e, '获取用户信息失败', event);
    }
};

// ===== 更新用户资料 =====
exports.updateProfile = async (event) => {
    try {
        const authUser = getUser(event);
        if (!authUser) return error('未登录', 401, event);

        const db = await connect();
        const user = await db.collection('users').findOne({ _id: authUser.userId });
        if (!user) return error('用户不存在', 404, event);

        const data = JSON.parse(event.body);
        const nickname = sanitizeString(data.nickname);
        const avatar = sanitizeString(data.avatar);

        const updates = {};
        if (nickname) {
            const trimmed = nickname.trim().substring(0, 30);
            // 检查昵称是否已被其他用户使用
            const existing = await db.collection('users').findOne({ nickname: trimmed, _id: { $ne: authUser.userId } });
            if (existing) return error('该昵称已被其他用户使用', 400, event);
            updates.nickname = trimmed;
        }
        if (avatar !== undefined && avatar !== '') {
            // avatar URL 验证：必须以 http:// 或 https:// 开头
            if (avatar !== '' && !/^https?:\/\//i.test(avatar)) {
                return error('头像URL格式不正确', 400, event);
            }
            updates.avatar = avatar.substring(0, 500);
        }

        await db.collection('users').updateOne({ _id: authUser.userId }, { $set: updates });

        // 返回更新后的完整用户信息
        const updated = await db.collection('users').findOne(
            { _id: authUser.userId },
            { projection: { passwordHash: 0, salt: 0 } }
        );

        return response({
            message: '资料更新成功',
            user: { userId: updated._id, username: updated.username, nickname: updated.nickname, avatar: updated.avatar || '', createdAt: updated.createdAt, lastLogin: updated.lastLogin }
        }, 200, event);
    } catch (e) {
        return safeError(e, '更新失败', event);
    }
};

// ===== 修改密码 =====
exports.changePassword = async (event) => {
    try {
        const authUser = getUser(event);
        if (!authUser) return error('未登录', 401, event);

        const db = await connect();
        const user = await db.collection('users').findOne({ _id: authUser.userId });
        if (!user) return error('用户不存在', 404, event);

        const data = JSON.parse(event.body);
        const oldPassword = sanitizeString(data.oldPassword);
        const newPassword = sanitizeString(data.newPassword);

        if (!oldPassword || !newPassword) return error('旧密码和新密码不能为空', 400, event);
        if (newPassword.length < 6 || newPassword.length > 50) return error('新密码长度为6-50个字符', 400, event);

        const oldHash = await hashPassword(oldPassword, user.salt);
        if (oldHash !== user.passwordHash) return error('旧密码错误', 400, event);

        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHash = await hashPassword(newPassword, salt);

        await db.collection('users').updateOne(
            { _id: authUser.userId },
            { $set: { passwordHash, salt } }
        );

        return response({ message: '密码修改成功' }, 200, event);
    } catch (e) {
        return safeError(e, '修改密码失败', event);
    }
};

// ===== 获取用户公开信息 =====
exports.getUserPublic = async (event) => {
    try {
        const db = await connect();
        const username = sanitizeString((event.queryStringParameters || {}).username || (event.pathParameters || {}).username);

        const user = await db.collection('users').findOne(
            { username },
            { projection: { passwordHash: 0, salt: 0 } }
        );

        if (!user) return error('用户不存在', 404, event);

        return response({
            user: { userId: user._id, username: user.username, nickname: user.nickname, avatar: user.avatar || '', createdAt: user.createdAt }
        }, 200, event);
    } catch (e) {
        return safeError(e, '获取用户信息失败', event);
    }
};

// ===== 检查用户名/昵称是否可用 =====
exports.checkAvailability = async (event) => {
    try {
        const db = await connect();
        const data = JSON.parse(event.body);
        const username = sanitizeString(data.username);
        const nickname = sanitizeString(data.nickname);

        const result = {};

        if (username) {
            result.username = !(await db.collection('users').findOne({ username }));
        }
        if (nickname) {
            result.nickname = !(await db.collection('users').findOne({ nickname }));
        }

        return response(result, 200, event);
    } catch (e) {
        return safeError(e, '检查失败', event);
    }
};

// ===== 帖子 API =====

exports.getThreads = async (event) => {
    try {
        const params = event.queryStringParameters || {};
        const category = sanitizeString(params.category) || 'all';
        const page = parseInt(params.page) || 1;
        const limit = Math.min(parseInt(params.limit) || 20, 100);
        const search = sanitizeString(params.search) || '';
        const sort = sanitizeString(params.sort) || 'latest';

        const db = await connect();
        let query = {};
        if (category !== 'all') {
            // 分类白名单校验
            if (!ALLOWED_CATEGORIES.includes(category)) {
                return error('无效的分类', 400, event);
            }
            query.category = category;
        }
        if (search) {
            const s = escapeRegex(search.toLowerCase());
            query.$or = [
                { title: { $regex: s, $options: 'i' } },
                { content: { $regex: s, $options: 'i' } }
            ];
        }

        let sortOption = {};
        if (sort === 'hot') sortOption = { likes_count: -1, replyCount: -1 };
        else if (sort === 'top') sortOption = { pinned: -1, replyCount: -1 };
        else sortOption = { pinned: -1, lastReplyAt: -1 };

        const total = await db.collection('threads').countDocuments(query);
        const threads = await db.collection('threads')
            .find(query)
            .sort(sortOption)
            .skip((page - 1) * limit)
            .limit(limit)
            .toArray();

        const totalPages = Math.ceil(total / limit);
        const paged = threads.map(t => ({ ...t, likes_count: (t.likes || []).length }));

        return response({ threads: paged, total, page, totalPages }, 200, event);
    } catch (e) {
        return safeError(e, '获取帖子失败', event);
    }
};

exports.getThread = async (event) => {
    try {
        const id = sanitizeString((event.queryStringParameters || {}).id || (event.pathParameters || {}).id);
        const db = await connect();
        const thread = await db.collection('threads').findOne({ _id: id });
        if (!thread) return error('帖子不存在', 404, event);

        await db.collection('threads').updateOne(
            { _id: id },
            { $inc: { viewCount: 1 } }
        );
        thread.viewCount = (thread.viewCount || 0) + 1;
        thread.likes_count = (thread.likes || []).length;

        const replies = await db.collection('replies')
            .find({ threadId: id })
            .sort({ createdAt: 1 })
            .toArray();
        const repliesWithLikes = replies.map(r => ({ ...r, likes_count: (r.likes || []).length }));

        return response({ thread, replies: repliesWithLikes }, 200, event);
    } catch (e) {
        return safeError(e, '获取帖子失败', event);
    }
};

exports.createThread = async (event) => {
    try {
        // 速率限制（基于 userId）
        const authUser = getUser(event);
        const userId = authUser ? authUser.userId : 'anonymous';
        if (!checkRateLimit('post_' + userId, 10, 60 * 1000)) {
            return error('发帖过于频繁，请稍后再试', 429, event);
        }

        const data = JSON.parse(event.body);
        const title = sanitizeString(data.title);
        const content = sanitizeString(data.content);
        const category = sanitizeString(data.category);
        const author = sanitizeString(data.author);
        const authorId = sanitizeString(data.authorId);
        const avatar = sanitizeString(data.avatar);

        if (!title || !content || !category || !author) return error('标题、内容、分类和作者不能为空', 400, event);

        // 分类白名单校验
        if (!ALLOWED_CATEGORIES.includes(category)) {
            return error('无效的分类', 400, event);
        }

        // avatar URL 验证
        if (avatar && !/^https?:\/\//i.test(avatar)) {
            return error('头像URL格式不正确', 400, event);
        }

        const db = await connect();
        const thread = {
            _id: 't_' + crypto.randomUUID().replace(/-/g, '').substring(0, 16),
            title: title.trim().substring(0, 100),
            content: content.trim().substring(0, 5000),
            category,
            author: author.trim().substring(0, 30),
            authorId,
            avatar: avatar || '',
            pinned: false,
            locked: false,
            likes: [],
            viewCount: 0,
            replyCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            lastReplyAt: new Date().toISOString()
        };

        await db.collection('threads').insertOne(thread);

        return response({ thread, message: '发帖成功' }, 201, event);
    } catch (e) {
        return safeError(e, '发帖失败', event);
    }
};

exports.createReply = async (event) => {
    try {
        // 速率限制（基于 userId）
        const authUser = getUser(event);
        const userId = authUser ? authUser.userId : 'anonymous';
        if (!checkRateLimit('post_' + userId, 10, 60 * 1000)) {
            return error('回复过于频繁，请稍后再试', 429, event);
        }

        const data = JSON.parse(event.body);
        const threadId = sanitizeString(data.threadId);
        const content = sanitizeString(data.content);
        const author = sanitizeString(data.author);
        const authorId = sanitizeString(data.authorId);
        const avatar = sanitizeString(data.avatar);

        if (!threadId || !content || !author) return error('帖子ID、内容和作者不能为空', 400, event);

        // avatar URL 验证
        if (avatar && !/^https?:\/\//i.test(avatar)) {
            return error('头像URL格式不正确', 400, event);
        }

        const db = await connect();
        const thread = await db.collection('threads').findOne({ _id: threadId });
        if (!thread) return error('帖子不存在', 404, event);
        if (thread.locked) return error('帖子已锁定，无法回复', 400, event);

        const reply = {
            _id: 'r_' + crypto.randomUUID().replace(/-/g, '').substring(0, 16),
            threadId,
            content: content.trim().substring(0, 2000),
            author: author.trim().substring(0, 30),
            authorId,
            avatar: avatar || '',
            likes: [],
            createdAt: new Date().toISOString()
        };

        await db.collection('replies').insertOne(reply);
        await db.collection('threads').updateOne(
            { _id: threadId },
            { $inc: { replyCount: 1 }, $set: { lastReplyAt: new Date().toISOString(), updatedAt: new Date().toISOString() } }
        );

        return response({ reply, message: '回复成功' }, 201, event);
    } catch (e) {
        return safeError(e, '回复失败', event);
    }
};

exports.toggleLike = async (event) => {
    try {
        const data = JSON.parse(event.body);
        const targetId = sanitizeString(data.targetId);
        const targetType = sanitizeString(data.targetType);
        const userId = sanitizeString(data.userId);

        if (!targetId || !targetType || !userId) return error('参数不完整', 400, event);

        const db = await connect();
        const coll = targetType === 'thread' ? 'threads' : 'replies';
        const item = await db.collection(coll).findOne({ _id: targetId });
        if (!item) return error('目标不存在', 404, event);

        if (!item.likes) item.likes = [];
        const idx = item.likes.indexOf(userId);
        const liked = idx === -1;
        if (liked) item.likes.push(userId);
        else item.likes.splice(idx, 1);

        await db.collection(coll).updateOne(
            { _id: targetId },
            { $set: { likes: item.likes } }
        );
        return response({ liked, likes_count: item.likes.length }, 200, event);
    } catch (e) {
        return safeError(e, '操作失败', event);
    }
};

// ===== 公告 API =====

exports.getAnnouncements = async (event) => {
    try {
        const db = await connect();
        const announcements = await db.collection('announcements')
            .find()
            .sort({ pinned: -1, createdAt: -1 })
            .limit(10)
            .toArray();
        return response({ announcements }, 200, event);
    } catch (e) {
        return safeError(e, '获取公告失败', event);
    }
};

exports.createAnnouncement = async (event) => {
    try {
        const user = await getUserWithRole(event);
        if (!requireRole(user, 'owner')) return error('权限不足，仅所有者可以发布公告', 403, event);

        const data = JSON.parse(event.body);
        const title = sanitizeString(data.title);
        const content = sanitizeString(data.content);
        const author = sanitizeString(data.author);

        if (!title || !content || !author) return error('标题、内容和作者不能为空', 400, event);

        const db = await connect();
        await db.collection('announcements').insertOne({
            _id: 'a_' + crypto.randomUUID().replace(/-/g, '').substring(0, 16),
            title: title.trim().substring(0, 100),
            content: content.trim().substring(0, 3000),
            author: author.trim(),
            pinned: false,
            createdAt: new Date().toISOString()
        });

        return response({ message: '公告发布成功' }, 201, event);
    } catch (e) {
        return safeError(e, '发布公告失败', event);
    }
};

// ===== 管理员 API =====

// 获取用户列表（仅管理员）
exports.getUsers = async (event) => {
    try {
        const user = await getUserWithRole(event);
        if (!requireRole(user, 'admin')) return error('权限不足', 403, event);

        const db = await connect();
        const users = await db.collection('users')
            .find({}, { projection: { passwordHash: 0, salt: 0 } })
            .sort({ createdAt: -1 })
            .toArray();

        return response({ users }, 200, event);
    } catch (e) {
        return safeError(e, '获取用户列表失败', event);
    }
};

// 修改用户角色（仅所有者）
exports.updateUserRole = async (event) => {
    try {
        const user = await getUserWithRole(event);
        if (!requireRole(user, 'owner')) return error('权限不足，仅所有者可以修改角色', 403, event);

        const data = JSON.parse(event.body);
        const targetUserId = sanitizeString(data.userId);
        const newRole = sanitizeString(data.role);

        if (!targetUserId || !newRole) return error('用户ID和角色不能为空', 400, event);
        if (!['user', 'admin', 'owner'].includes(newRole)) return error('无效的角色', 400, event);

        const db = await connect();
        const target = await db.collection('users').findOne({ _id: targetUserId });
        if (!target) return error('用户不存在', 404, event);
        if (target.role === 'owner' && targetUserId !== user.userId) {
            return error('不能修改其他所有者的角色', 403, event);
        }

        await db.collection('users').updateOne(
            { _id: targetUserId },
            { $set: { role: newRole } }
        );

        return response({ message: '角色更新成功' }, 200, event);
    } catch (e) {
        return safeError(e, '更新角色失败', event);
    }
};

// 封禁/解封用户（仅管理员）
exports.banUser = async (event) => {
    try {
        const user = await getUserWithRole(event);
        if (!requireRole(user, 'admin')) return error('权限不足', 403, event);

        const data = JSON.parse(event.body);
        const targetUserId = sanitizeString(data.userId);
        const banned = data.banned === true;

        if (!targetUserId) return error('用户ID不能为空', 400, event);

        const db = await connect();
        const target = await db.collection('users').findOne({ _id: targetUserId });
        if (!target) return error('用户不存在', 404, event);
        if (target.role === 'owner') return error('不能封禁所有者', 403, event);
        if (targetUserId === user.userId) return error('不能封禁自己', 403, event);

        await db.collection('users').updateOne(
            { _id: targetUserId },
            { $set: { banned } }
        );

        return response({ message: banned ? '用户已封禁' : '用户已解封' }, 200, event);
    } catch (e) {
        return safeError(e, '操作失败', event);
    }
};

// 删除帖子（管理员、所有者或帖子发布者）
exports.deleteThread = async (event) => {
    try {
        const user = await getUserWithRole(event);
        if (!user) return error('未登录', 401, event);

        const id = sanitizeString((event.queryStringParameters || {}).id || (event.pathParameters || {}).id);
        if (!id) return error('帖子ID不能为空', 400, event);

        const db = await connect();
        const thread = await db.collection('threads').findOne({ _id: id });
        if (!thread) return error('帖子不存在', 404, event);

        // 权限检查：管理员/所有者 或 帖子作者本人
        const isAdmin = requireRole(user, 'admin');
        const isAuthor = thread.authorId === user.userId;
        if (!isAdmin && !isAuthor) {
            return error('权限不足：只有管理员或帖子发布者可以删除', 403, event);
        }

        await db.collection('threads').deleteOne({ _id: id });
        await db.collection('replies').deleteMany({ threadId: id });

        return response({ message: '帖子已删除' }, 200, event);
    } catch (e) {
        return safeError(e, '删除帖子失败', event);
    }
};

// 置顶/取消置顶帖子（仅管理员）
exports.pinThread = async (event) => {
    try {
        const user = await getUserWithRole(event);
        if (!requireRole(user, 'admin')) return error('权限不足', 403, event);

        const data = JSON.parse(event.body);
        const id = sanitizeString(data.id);
        const pinned = data.pinned === true;

        if (!id) return error('帖子ID不能为空', 400, event);

        const db = await connect();
        const thread = await db.collection('threads').findOne({ _id: id });
        if (!thread) return error('帖子不存在', 404, event);

        await db.collection('threads').updateOne(
            { _id: id },
            { $set: { pinned } }
        );

        return response({ message: pinned ? '帖子已置顶' : '帖子已取消置顶' }, 200, event);
    } catch (e) {
        return safeError(e, '操作失败', event);
    }
};

// 锁定/解锁帖子（仅管理员）
exports.lockThread = async (event) => {
    try {
        const user = await getUserWithRole(event);
        if (!requireRole(user, 'admin')) return error('权限不足', 403, event);

        const data = JSON.parse(event.body);
        const id = sanitizeString(data.id);
        const locked = data.locked === true;

        if (!id) return error('帖子ID不能为空', 400, event);

        const db = await connect();
        const thread = await db.collection('threads').findOne({ _id: id });
        if (!thread) return error('帖子不存在', 404, event);

        await db.collection('threads').updateOne(
            { _id: id },
            { $set: { locked } }
        );

        return response({ message: locked ? '帖子已锁定' : '帖子已解锁' }, 200, event);
    } catch (e) {
        return safeError(e, '操作失败', event);
    }
};

// ===== Netlify Handler 路由分发 =====
const handlers = {
    'auth/login': exports.login,
    'auth/register': exports.register,
    'auth/reset-password': exports.resetPassword,
    'auth/me': exports.getMe,
    'auth/update-profile': exports.updateProfile,
    'auth/change-password': exports.changePassword,
    'auth/check-availability': exports.checkAvailability,
    'auth/user': exports.getUserPublic,
    'forum/getThreads': exports.getThreads,
    'forum/getThread': exports.getThread,
    'forum/createThread': exports.createThread,
    'forum/createReply': exports.createReply,
    'forum/toggleLike': exports.toggleLike,
    'forum/getAnnouncements': exports.getAnnouncements,
    'forum/createAnnouncement': exports.createAnnouncement,
    'admin/getUsers': exports.getUsers,
    'admin/updateUserRole': exports.updateUserRole,
    'admin/banUser': exports.banUser,
    'admin/deleteThread': exports.deleteThread,
    'admin/pinThread': exports.pinThread,
    'admin/lockThread': exports.lockThread,
};

exports.handler = async (event, context) => {
    // CSRF 保护：OPTIONS 跳过检查
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers: buildHeaders(event), body: '' };
    }

    // CSRF 保护：POST/PUT/DELETE 必须携带 X-Requested-With 头
    const mutatingMethods = ['POST', 'PUT', 'DELETE'];
    if (mutatingMethods.includes(event.httpMethod)) {
        const requestedWith = event.headers['x-requested-with'] || event.headers['X-Requested-With'] || '';
        if (requestedWith !== 'XMLHttpRequest') {
            return {
                statusCode: 403,
                headers: buildHeaders(event),
                body: JSON.stringify({ error: 'CSRF 验证失败：缺少 X-Requested-With 头' })
            };
        }
    }

    let rawPath = event.rawUrl || event.path || '';
    rawPath = rawPath.split('?')[0];
    if (rawPath.includes('://')) {
        try { rawPath = new URL(rawPath).pathname; } catch {}
    }
    const routePath = rawPath.replace(/^\/api\//, '');

    let handler = handlers[routePath];
    let routeKey = routePath;
    if (!handler) {
        routeKey = routePath.replace(/\/[^/]+$/, '');
        handler = handlers[routeKey];
    }
    if (!handler) {
        return error('API not found: ' + routeKey, 404, event);
    }

    return handler(event, context);
};
