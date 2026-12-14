# Engineering Playbook

供人阅读、评审和维护的架构经验库。从 [来源项目](https://github.com/mlt519666/shiji-reservation#architecture--playbook) 提炼，示例使用通用资源、配额和凭证。

```text
adr/0001-architecture.md
adr/0002-concurrency.md
templates/frontend/README.md
templates/backend-concurrency/README.md
templates/backend-concurrency/allocation.py
prd-trigger-matrix.md
MAINTENANCE.md
source-audit.md
scripts/publish.sh
```

按[需求路由](prd-trigger-matrix.md)选模板，依据 ADR 评估取舍。代码骨架须通过目标数据库的事务测试后再接入应用。AI 决策入口为独立的 engineering-architecture Skill。既有案例与演示见[经验库](https://github.com/mlt519666/project-experience-kit)。

本地发布运行 `bash scripts/publish.sh OWNER`。脚本使用已登录的 gh，初始化并提交尚未初始化的本地目录、创建私有仓库并推送。已有仓库可使用普通 Git 更新。

## 需求回放示例

[拾集原始 PRD 三维路由回放](examples/shiji-prd-replay.md)，含逐条选型、前后端落地、验收证据和仍待确认的原文技术条款。
