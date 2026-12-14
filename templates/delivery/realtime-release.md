# 部署、跨端与持续交付

## 新项目最小部署模板

优先单区域、稳定 HTTPS 入口、Nginx 静态与 API/WS 路由、后端私网监听、持久数据卷与健康检查。已有项目按真实资产分层，不为复用模板迁移正常账户。Docker Compose 适合本案例单机可恢复编排，不提供多机高可用。

Nginx 的 Upgrade/Connection 是逐跳头，需要显式转发，见[官方文档](https://nginx.org/en/docs/http/websocket.html)。示意配置不是可直接覆盖原站的完整配置：

```nginx
# http 层
map $http_upgrade $connection_upgrade { default upgrade; '' ''; }
# 已有 HTTPS server 内：上游名按项目替换，后端不直接暴露公网
location /api/rooms/ {
    proxy_pass http://realtime_pool;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_buffering off;
    proxy_read_timeout 75s;
}
```

上例匹配所有 `/api/rooms/`，**实际项目应按控制面与 input/stream 路径细分**，否则建房、查房会误送实时服务。设置心跳与超时须配套。鉴权头只信受控代理，清除客户端伪造内部证明。安全组、TLS、站点接入要求各自独立，更换端口不替代法律或平台要求；发布时查当前要求，不把历史建议当许可。

## 发布顺序

1. 确认当前源码、线上静态版本、后端和数据库迁移；不要将旧副本全量盖上去。
2. 兼容性变更先支持新旧客户端，迁移备份并验证回退边界；数据迁移失败不得靠回滚代码假装恢复。
3. 静态发布到新版本目录，校验文件与 API/WS 后再切换 `current`；保留上一版。Nginx `-t` 成功后平滑 reload。
4. 验证注册/登录、已有账号、造型、好友、房间两轮、总榜/分榜、退出重登和旧链接。临时测试数据隔离并准确清理。
5. 同步 GitHub、README、说明书、测试证据与发布地址。记录未测事项、版本和回滚点。

复制归档时排除密钥、`.env`、数据库、WAL、会话、测试账号、平台凭据与 node_modules；持久数据与只读代码分卷。SQLite备份需一致性方案，不只随手复制正在写的主文件。证书自动续签要有失败告警及演练。

## 嵌入 H5 与商店

独立构建使用同一核心资源，把入口差异集中在认证和 API 适配层。第三方 Cookie 被限制时，单独 Bearer 入口丢弃 Cookie/Set-Cookie，跨域只允许需要的方法/头；本例通配来源是**不携带 Cookie**的选择，不可复制到凭据 CORS。WS 短期票据和成员授权必须真测，伪造票据应失败。

商店字段先读后写，保留其他版本修改；上传资源不代表已绑定当前主包。上传、绑定、预检、提交审核、审核通过、公开发布、客户端启动是不同状态，逐项回读。封面标题与正式名称一致，准备平台指定横/竖尺寸。素材生成与平台无 AIGC 服务声明不是同一概念，不能因此误填隐私/服务能力。

外部审核等待时只报告真实状态；需要监控则配置有停止条件的自动任务，不能把本轮没有持续执行的事项说成会永久关注。
