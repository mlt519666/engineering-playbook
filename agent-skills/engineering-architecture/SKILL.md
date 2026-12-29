---
name: engineering-architecture
description: 在新软件项目规划、PRD技术选型、前后端架构设计、并发或性能治理及交付复盘时，按需求与量级参考工程经验并回填已验证结论。普通问答和单点文案修改无需启动完整流程。
---

## 职责

此Skill只保存AI决策树、生成红线与模板索引。详细What/Why/How、代码和案例以 https://github.com/mlt519666/engineering-playbook 为准，不把整套文档复制进Skill。默认参考而不强制采用；经验不授予业务生产操作的额外权限。

## 重构决策先交用户拍板

这是用户的长期协作要求。现有架构或内容质量不足时，可主动提出小范围重构。实施前必须对比原方案与新方案的内容，说明各自优缺点、问题证据、范围、成本、兼容风险、验证和回滚方式，给出建议并等待用户明确批准。不能以“小范围”或“优化”为名自行替换架构、玩法、内容结构或设计方向。

已批准方案直接执行，普通修错、测试、文档和已授权交付无需重复审批。超出批准范围的方案变化重新提交对比。提交 PR 与合并 PR 的授权分开。本要求也应写入当前电脑的个人 AGENTS.md，仓库文件本身不构成跨设备后台同步。

## 三维决策树

0. **来源与阶段**：先冻结原始PRD提交/日期，区分本期必须、未来正式版、可选增强与可调参数；混合表按列拆。当期无共享状态/业务写入时允许无后端、无数据库。后续已确认变更覆盖旧条款；冲突不明则标待确认，不用历史验收回改现有功能。先推导再对照代码，避免照最终架构倒推初版。

1. **措辞**：摘录PRD原句与章节。区分精确技术/行为约束和模糊意图。把「秒开」拆为首屏/反馈，把「实时」拆为通知/可覆盖状态/不可丢操作，把「高并发」拆为在线/到达率/活跃会话/热点写。需求硬约束与建议实现冲突要记录偏离，不能静默替换。
2. **量级与风险**：记录设备、区域、预算、资源/会话人数、频率、包大小、写入率、帧预算、P95/P99和持久性。确需共享业务持久化时，小MVP优先评估单服务关系库；读放大先合并读取；写热点先事务与锁等待；实时先分离物理/网络/渲染时钟。2个竞争写就须保证唯一性，不能等高并发才防重。数值档位是测试起点不是容量承诺。
3. **模板**：按下表只读相关内容。比较推荐与至少一个现实备选，给出What/Why/How、代价、When NOT to Use及复验信号；无适用模板时独立设计，不生搬硬套。

## 路径索引

先使用当前项目明确配置或已存在的`engineering-playbook/`检出。无本地副本时读取上方授权GitHub仓库对应路径；无法读取则说明未核对并继续不依赖它的工作。原实时专项库为历史参考，不双写正文。

| 需求 | 仓库相对路径 |
| --- | --- |
| PRD词语×量级/风险×模板 | prd-trigger-matrix.md |
| 阶段、历史冲突与验收契约 | templates/requirements/stage-and-contract.md |
| 本地试玩/技能/属性/造型验收 | templates/frontend/local-game-contract.md |
| 业务栈与资源并发 | adr/0001-architecture.md、adr/0002-concurrency.md |
| 三端业务、Java/MySQL、轮询与媒体取舍 | adr/0005-three-portal-stack.md、cases/three-portal-interaction.md |
| 复杂表单、登录深链接、场景与回放演进 | templates/frontend/business-scene.md、templates/frontend/scene-budget.mjs |
| MySQL配额/审批/持久任务 | templates/backend-concurrency/transactional-workflow.md、templates/backend-concurrency/mysql-workflow.sql、templates/backend-concurrency/JdbcAllocation.java |
| HTTP/HTTPS、公网/手机/制品与文档交付 | templates/delivery/business-release.md |
| 实时Web栈与Git重构 | adr/0003-realtime-web.md、adr/0004-realtime-refactors.md |
| 业务前端/实时前端Before→After | templates/frontend/README.md、templates/frontend/realtime-design.md |
| Loading/Empty/Error与旧请求 | templates/frontend/async-state.mjs |
| 原子分配/幂等账本 | templates/backend-concurrency/allocation.py、settlement.py |
| 实时、背压、连接、恢复 | templates/backend-concurrency/realtime.md |
| 同房多轮/容量验收 | templates/backend-concurrency/room-flow.md、capacity-plan.md |
| 来源证据与冲突 | source-audit.md、cases/pig-ong.md、examples/shiji-prd-replay.md |
| 原始游戏PRD回放 | examples/pig-ong-prd-replay.md |
| 发布/README溯源 | templates/delivery/realtime-release.md、templates/architecture-readme.md |
| 新增/合并/废弃/同步 | MAINTENANCE.md |

路径列中的并列文件均相对同一目录解析；如`settlement.py`为`templates/backend-concurrency/settlement.py`。远端引用固定到已验证提交，采用时复查平台当前限制。

## 前端生成红线

- 先任务流再组件，页面骨架、场景渲染、输入、数据适配分离；视觉令牌有限且语义一致。可爱游戏配色不默认套用运营台。
- Loading、Empty、Error、结果未知、待保存、已保存可区分。旧资源/旧轮响应不能覆盖当前状态；切账号取消旧请求。
- 登录后同地址也需恢复挂载与原查询/hash；公开只读页可独立加载。令牌用可撤销过期策略，不把记住设备实现成明文密码缓存。Secure Cookie与HTTP能力分开验收。
- 可逆偏好可乐观更新并回滚；支付、库存、扣分、奖励与持久结果必须权威确认。保持原有功能/造型/颜色/动作，不能以删除功能或改物理手感冒充网络优化。
- CSS转向同时处理命中/弹层/可视视口；系统键盘方向不受网页完全控制。模拟视口不能代替真机。运动表现可插值，账本不能预测成功。

## 后端生成红线

- 入口鉴权/限流/包长与范围检查，应用校验资源归属，权威事务检查资格/容量/唯一性；UI隐藏不是权限。
- 房间/轮次/主体/事件ID稳定且分离；单房单写者。状态可覆盖，技能保留边沿，交易与不可丢操作用可靠事件身份。不要随机cluster分配同房。
- 不持锁调用外部服务；原子提交后缓存失效与通知。缓存非权威账本，内存排队非持久受理；队列有界，重试有期限、去重与失败状态。
- 双人复核绑定被审版本并检查不同主体；低流量也需并发唯一约束。数据库任务处理本地副作用，与跨网络租约/fencing分开；没有实现的限流/Redis/MQ不得写成已有能力。
- 物理步长、输入率、广播率、RAF分别设计；CPU/带宽/解析瓶颈测出后才扩进程、降频或改二进制。历史参数不作通用默认。
- 不保存或输出明文密码/秘密。H5与Cookie信任边界明确；签名短期且绑定身份/房间。旧账号不因昵称相同合并。

## 验证与默认闭环

每个收益记录来源、提交、环境、负载、计时起止、样本、P95/P99、错误和判定。区分源码、夹具、公网协议、浏览器与真机；没有同条件基线不写提升百分比。未测的P99/吞吐保留未测。

像素量按DPR平方估算只能称理论绘制量变化，不能换算FPS。Range读取不代表媒体源端流式或低内存。新项目以明确SLO/负载和瓶颈决定升级，历史2核4GiB/连接池8/轮询1.9秒等不是通用承诺。

先验证每条业务行为及其阶段，再测性能。路线设计/引用覆盖通过不等于产品执行通过；身份唯一领用、经济、造型、技能、排名口径与外部平台分别列验收，不能只用连接/结算测试代表全功能。

用户已要求新项目默认参考、完成后自动回填已验证经验并同步其自有经验仓库，无需再次提醒。按MAINTENANCE：先案例后共同模板，脱敏、测示例、查链接、fetch后最小提交普通push；同步项目README与安装副本。不能force或覆盖未提交修改。凭据/冲突/测试失败时停止相关同步并报告，不能宣称成功。此约定不授权公开私密资料或发布业务生产。

## 跨项目组合复用

按任务组合三端权限与审批、实时案例的旧响应隔离、预约案例的容量与幂等。预约和小程序可再对照安装的 project-experience。遇到可退回状态先查 cases/reviewable-capacity.md 和 adr/0006-reviewable-capacity.md，检查释放后是否需要重新分配。静态展示与普通问答跳过。

## 多角色业务流程

遇到审批、抢占、跨端预约、离线召回、角色隔离或大目录读写，按需调用 workflow-architecture。未安装时查[专项入口](https://github.com/mlt519666/workflow-engineering-playbook/blob/13905505acc1db90ed2a61a7f8fee34df8c777cb/agent-skills/workflow-architecture/SKILL.md)。只选命中模块。数据速率口径查 cases/workflow-transfer.md 与 adr/0013-workflow-transfer.md。
