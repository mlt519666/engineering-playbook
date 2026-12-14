<!-- Replace uppercase placeholders before adding to a business README. -->
## Architecture & Playbook

核心架构：`FRONTEND_STACK` 负责 `UI_BOUNDARY`，`SERVICE_STACK` 负责 `AUTHORITY_BOUNDARY`，`DATABASE_STACK` 保存 `PERSISTENT_FACTS`；`DEPLOYMENT_STACK` 提供 `ROUTING_AND_RECOVERY`。

| 入口 | 链接 |
| --- | --- |
| 架构经验库与选型 | [Playbook](https://github.com/OWNER/engineering-playbook) · [需求路由](https://github.com/OWNER/engineering-playbook/blob/main/prd-trigger-matrix.md) |
| 本项目案例与证据 | [案例](https://github.com/OWNER/engineering-playbook/blob/main/cases/PROJECT.md) |
| 架构决策与模板 | [ADR](https://github.com/OWNER/engineering-playbook/blob/main/adr/ADR.md) · [模板](https://github.com/OWNER/engineering-playbook/tree/main/templates) |

源码基线 `SOURCE_COMMIT`；验证范围 `VERIFIED_SCOPE`；未测 `UNVERIFIED_SCOPE`。性能数据须带设备、网络、负载、计时定义和样本；不把单点成绩写成普适容量。新项目按需求参考，完成后只将验证过的经验脱敏回填。
