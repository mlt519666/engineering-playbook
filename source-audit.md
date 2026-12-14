# 源项目扫描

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
