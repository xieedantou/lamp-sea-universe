// 此文件已废弃，所有 API 已合并到 auth.js
// 保留此文件以防止旧部署缓存引用
exports.handler = async () => ({
    statusCode: 410,
    body: JSON.stringify({ error: 'API moved to auth.js' })
});
