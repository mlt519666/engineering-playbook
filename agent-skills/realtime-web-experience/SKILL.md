---
name: realtime-web-experience
description: 为轻量Web3D、多人互动、好友房、跨端账号和实时协作选择方案，定位输入/网络/渲染卡顿并复盘验证经验。普通表单不套用实时模拟架构。
---

这是实时领域的精简入口。详细模板以 https://github.com/mlt519666/engineering-playbook 为准；优先读取当前项目已配置/存在的本地检出，按需读取具体文件，不复制整套正文。通用PRD规划使用engineering-architecture（若可用），此入口独立提供最少约束，不要求额外Skill才能执行。

## 三维路由

0. 锁定输入版本，拆本期/未来正式版/可选与参数；先按原始需求推导，再对照实现。离线试玩不默认引入服务器/关系库，二维弹性动画不自动选Three.js；后续明确变更覆盖旧规则，试Skill不能回改现版。

1. 摘录原句：精确技术词与模糊体验词分开。「联机」区分回合制、通知与连续运动；「丝滑」分FPS、RTT、快照抖动与结算等待。
2. 定义量级/风险：设备、区域、每房人数、活跃房数、输入/快照大小、帧和延迟预算、存储事实。确需联机时先评估单服务MVP；2人接触也需碰撞规则一致，2次重复结算也需幂等；房间扩容取决于剖析，不凭在线数盲上组件。
3. 选推荐和现实备选，写What/Why/How、代价、禁用场景、升级信号。没有真3D需求不用WebGL；重型原生管线重评引擎；普通业务使用事务模板。

| 任务 | Playbook相对路径 |
| --- | --- |
| 需求精确/模糊词与规模 | prd-trigger-matrix.md |
| 阶段/历史冲突与完整功能验收 | templates/requirements/stage-and-contract.md、templates/frontend/local-game-contract.md |
| 技术比较/重要Git演进 | adr/0003-realtime-web.md、adr/0004-realtime-refactors.md |
| 前端、横屏、3D、状态反馈 | templates/frontend/realtime-design.md |
| DOM表单与场景、媒体回放、DPR取舍 | templates/frontend/business-scene.md、templates/frontend/scene-budget.mjs |
| 秒级轮询与真低延迟的分水岭 | adr/0005-three-portal-stack.md、cases/three-portal-interaction.md |
| 权威房间、连接/背压、账本 | templates/backend-concurrency/realtime.md |
| 同房重开与容量 | templates/backend-concurrency/room-flow.md、capacity-plan.md |
| 案例证据与参数边界 | cases/pig-ong.md |
| 原始需求完整试跑 | examples/pig-ong-prd-replay.md |
| 发布与增量沉淀 | templates/delivery/realtime-release.md、MAINTENANCE.md |

## 生成与验收红线

- 保留明确要求的功能、造型、颜色、技能与Q弹；物理、网络、RAF分开，优化网络不能改规则冒充提升。
- 权威事实、表现与持久化分离；预测不代替碰撞/胜负权威，保存确认前不得标已保存。轮次序号拒绝旧结果，单房单写者。
- 最新方向可覆盖但技能保留边沿；可靠业务事件按身份确认/去重；队列、外推、重试均有界。身份校验、包长/速率、签名票据与存储事务在后端。
- 视觉任务分组，Loading/Empty/Error明确，旧请求不可覆盖新资源。横屏同时转换命中/布局，手机键盘与平台H5需真机。
- 实测需环境、版本、样本、分位数、错误和落库；夹具、公网、浏览器、真机分别判定，未测P99/容量不造数。
- 技能/经济/造型/首领唯一性/排名规则按需求逐项验收；不能用性能指标或路由覆盖率代替产品通过。外部平台代码和原型不等于已接通交付。

新项目默认按需参考，完成后按MAINTENANCE脱敏回填已验证结论并同步用户自有经验库和项目README；无凭据或冲突报告未同步，不force，不因此修改业务生产。
