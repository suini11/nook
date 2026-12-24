# 私人论文 AI 助手（GitHub Pages + Cloudflare Worker）

本项目分为静态前端和安全代理后端。**不要把 API Key 或访问密码写进 GitHub 文件。**

## 1. 部署安全后端（Cloudflare Workers）

1. 登录 Cloudflare，打开 Workers & Pages，创建 Worker。
2. 将 `worker/worker.js` 的全部内容粘贴到 Worker 编辑器并部署。
3. 在 Worker 的 Settings → Variables and Secrets 添加：
   - `API_BASE_URL`（普通变量）：中转站 API 根地址，可带或不带 `/v1`，例如 `https://relay.example.com/v1`。
   - `API_KEY`（Secret）：中转站密钥。
   - `ACCESS_PASSWORD`（Secret）：自己设置一个足够长、独立的访问密码。
4. 保存并重新部署。记下 Worker 地址，例如 `https://private-thesis-ai.xxx.workers.dev`。
5. 可选：在 Cloudflare 为 Worker 配置速率限制/访问策略。当前示例使用共享访问密码，适合个人小范围使用；若公开分享网址，不要把密码交给别人。

## 2. 部署 GitHub Pages

1. 创建一个 **Private** GitHub 仓库（私有仓库不能直接用 GitHub Pages 免费发布；如果 Pages 需要公开仓库，请只放不含密钥的前端代码）。
2. 将 `site/` 文件夹里的三个文件 `index.html`、`style.css`、`app.js` 放到仓库根目录。
3. GitHub 仓库 → Settings → Pages → Deploy from a branch → 选择 `main` 和 `/ (root)` → Save。
4. 等待 GitHub Pages 给出网址后，用 iPhone Safari 打开。

> GitHub Pages 通常要求仓库公开（免费方案）；公开仓库中只允许放前端代码。密钥只放在 Cloudflare Worker Secrets。

## 3. 首次使用

1. 打开网页，点左侧「API 设置」。
2. 填 Worker 地址和你自己设置的访问密码。
3. 点「连接并获取模型」，选模型。
4. 开始聊天，或上传 PDF / DOCX。

## 隐私与限制（请先读）

- API Key 只保存在 Cloudflare Worker Secret，不发给浏览器，也不写入 GitHub。
- 访问密码由浏览器通过 HTTPS 发给 Worker；前端只在当前标签页会话中暂存，不写入 localStorage。
- 聊天记录和记忆保存在当前浏览器的 localStorage；不会自动同步到云端。请勿在公用设备使用。
- 上传的 PDF/DOCX 在浏览器本地提取文本；发送消息时，抽取出的正文会发送到你的 Worker，再转发给中转站。**中转站能处理/看到你发送的内容**，请确认其隐私政策。
- 该示例没有云端数据库，也不提供跨设备同步。清理浏览器数据会丢失本地聊天记录。
- 自动摘要只在聊天记录超过一定长度时触发；模型仍有上下文限制。大型论文会截断到 180,000 字符，建议按章节上传、分段润色。
- PDF/DOCX 解析由第三方 CDN 库提供；首次打开需要联网。对于扫描版 PDF（图片型 PDF），需要 OCR，本版暂不支持。
- 本版未实现流式输出、真正的精确 Token 计数、复杂表格/脚注/批注保真。润色结果请人工核对。
- 浏览器本地存储不是加密保险箱；如果设备被他人解锁，聊天记录可能被读取。建议开启手机锁屏并避免共享设备。
- 生产使用前，建议给 Worker 增加来源限制、速率限制和更强的身份认证。CORS `*` 不是访问控制；真正的保护是访问密码和 Worker Secret。

## 文件结构

- `site/`：GitHub Pages 前端
- `worker/worker.js`：Cloudflare Worker API 代理
- `worker/wrangler.toml`：可选 Wrangler 配置

## 中转站兼容要求

中转站需支持 `GET /v1/models` 和 `POST /v1/chat/completions`。部分中转站可能有额外鉴权或路径要求，需要按其文档调整。
