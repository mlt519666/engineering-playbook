# 源项目扫描

## 2026-12-14 三端业务与轻互动增量

源码来源为[三端项目](https://github.com/mlt519666/charity-management-system)，功能77b67a0、文档2d4bdec。核对 apps 三端、package.json/pom.xml、23份迁移、LocalAccounts/LocalSessions、ProjectWorkflow、ChannelInbox/ChannelWorker、FundraisingShows/StageMusic、game.css/riverWorld及10个关键Git变更。扫描发现HTTP轮询与DB任务均已实现，Redis、独立MQ、全局限流与容量压测没有证据。

细节、参数和证据边界见[案例](cases/three-portal-interaction.md)、[选型比较](adr/0005-three-portal-stack.md)。源码引用属于用户授权追溯，案例与代码骨架不含原始业务字段值、IP、账号、资质、客户数据或媒体文件。历史实时案例与本案例的测试范围及参数分别记录。


## 2026-12-14：实时 Web 项目增量

来源 [pig-ong](https://github.com/mlt519666/pig-ong)，功能基线`fc658d2`；README关联提交`e243e98`不改变运行逻辑。核对源码、依赖、SQL、部署配置及重要Git差异，未修改线上游戏。

| 检视入口 | 本轮发现 |
| --- | --- |
| dist/engine.js、game.js、arena3d.js、online.js、audio.js | 纯模拟、3D/DOM分工、触控、插值预测、接触修正、时间线音效 |
| server/package.json、pnpm-lock.yaml | 实时运行依赖ws 8.23.1，Node24部署；无Redis/Kafka/二进制框架运行依赖 |
| server/api.mjs、ecs-live.mjs、ecs-account-relay.mjs | 权威房间、事务结算、状态版本、检查点、HTTP2连接恢复 |
| drizzle/0000..0008 SQL、local.mjs | SQL迁移、唯一键/触发器；实际SQLite适配不是Drizzle ORM |
| compose.*、deploy/、wrangler.example.jsonc、taptap/build.mjs | Nginx/Compose、Workers/D1及兼容DurableObject路径，H5认证适配 |
| unity/Packages/manifest.json | 原型/接入资料，不证明正式Web内核是Unity |
| server/test-*.mjs、docs/taptap-qa-20261212.md | 六模式夹具、慢结算、H5鉴权、公网/浏览器证据；手机本轮实测未完成 |

重要差异与What/Why/How见[ADR0004](adr/0004-realtime-refactors.md)，收益边界见[案例](cases/pig-ong.md)。历史开发文档存在过时频率/碰撞说明，不能覆盖当前源码。以下保留原预约项目扫描，不混用两项目的参数或压测成绩。

## 预约业务原始扫描

扫描依据为源项目提交 735a680 附近的代码、依赖和 Git 历史。

| 范围 | 检视入口 | 工程要点 |
| --- | --- | --- |
| 顾客、运营、微信端 | public/、miniprogram/ | 双端登录分流，竖版活动、预约状态、凭证、积分与兑换，后台按角色组织任务 |
| 网关与分配 | gateway.js、status_stream.js、reservation_ingress.js、reservation_batch.py | 读合并、推送、写入串行合批和事务校验 |
| 身份、积分及订单 | customer_auth.py、admin_controls.py、points.py、mall.py、shop_demo.py | 私有资源归属、流水与冲正、区分测试结算和真实支付 |
| 运维与集成 | audit_exports.py、reminders.py、alerts.py、wechat.py、sms.py、cloud_database.py | 异步导出、事件提醒、备份恢复和外部平台适配 |
| 依赖和部署 | requirements.txt、Dockerfile、deploy/、edge_proxy/ | Python 3.12、Node 24、qrcode 8.2、pypng 0.20220715.0、云镜像 libSQL 0.1.11。Go 入口和 Nginx 是可选路径，workers.dev 为云转发 |
| 验证 | test_*.py/js、load_accounts.js、docs/LOAD_500_RESULTS.md | 功能、并发、部署版本和数据核对 |

演进证据见 [Git 历史](https://github.com/mlt519666/shiji-reservation/commits/main/) 与 [原始验收](https://github.com/mlt519666/shiji-reservation/blob/main/docs/LOAD_500_RESULTS.md)。主要变更是 3e83a16 登录分流、961f407 角色工作台、368d854 SSE、b152e98 HTTP 复用、48328ca 入口合并、404c782 云库兼容和 4591476 批次限量。
