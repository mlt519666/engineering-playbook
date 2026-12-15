# PRD 三维触发路由

## 三端业务与轻互动补充路由

以下为[三端案例](cases/three-portal-interaction.md)带来的增量，按原句精度×风险/规模×模板匹配。数值为测量起点，不能当本案例已验证容量。

| 精确词或模糊词 | 类型与需要确认的含义 | 小规模起点与量级分水岭 | 优先模板与禁用条件 |
| --- | --- | --- | --- |
| Vue、Java21、MySQL8、Three.js | 精确候选，先确认必须还是建议 | 继承正常现有栈；只在约束冲突或已证瓶颈时替换 | [ADR0005](adr/0005-three-portal-stack.md)，不能借模板静默改硬约束 |
| 三个端、统一登录、多角色 | 模糊业务，确认入口/主体/岗位/资源归属 | 两个入口起即统一身份与服务端鉴权；多副本时重评Session共享 | [事务工作流](templates/backend-concurrency/transactional-workflow.md) |
| 两人审核、另一人确认 | 精确行为，需不同审核主体与版本 | 从首次发布即需事务复查，任何规模都不许仅靠UI | 同上，发布快照不可覆盖原审核对象 |
| 库存、余量、同人一次、防重复 | 模糊风险，需定义主体/资源/请求 | 两请求起即唯一键与事务；热点锁等待超预算再优化 | [MySQL骨架](templates/backend-concurrency/mysql-workflow.sql)、[JDBC](templates/backend-concurrency/JdbcAllocation.java) |
| 回调、异步处理、稍后确认 | 混合词，区分已受理与完成 | 先用持久任务并测积压；若持续输入率大于消费率，评估批处理/MQ | [事务工作流](templates/backend-concurrency/transactional-workflow.md)，内存排队不得冒称持久受理 |
| 实时在线、附近好友、共同观看 | 模糊体验，允许几秒传播还是要求低延迟 | 容忍秒级可轮询；如100客户端每周期k请求，约100k/周期秒数RPS，超读预算或SLO时评估SSE/WS | [业务场景](templates/frontend/business-scene.md)、已有实时模板 |
| 丝滑、卡顿、低端手机 | 模糊，拆FPS、响应、网络、触控 | 首台目标真机就测帧耗时；DPR平方影响像素，不自动代表帧率 | [场景预算](templates/frontend/scene-budget.mjs)，纯DOM场景不应用WebGL参数 |
| 记住密码、免登录、找回 | 模糊，确认浏览器密码管理与持久令牌 | 首次实现即定义撤销/过期；HTTP入口不能承诺Secure Cookie持久恢复 | [交付](templates/delivery/business-release.md)，禁止localStorage明文密码 |
| 文件上传、配乐、回放、拖动进度 | 混合，确认文件数/大小/带宽/公开权限 | 小媒体可限额BLOB；达到堆/库/备份/出口预算则对象存储；Range不保证源端流式 | [ADR0005](adr/0005-three-portal-stack.md)及[前端](templates/frontend/business-scene.md) |
| 清单准入、工号、一次性码 | 精确规则与模糊字段混合 | 单人注册即需事务领用、有效期与状态；批导入需二次校验 | [事务工作流](templates/backend-concurrency/transactional-workflow.md) |
| 导入Excel、预览、重复行 | 行为词，确认错误粒度与全有全无 | 小文件同步预览；超过上传/内存/响应预算则分页预览或异步任务 | 同上，预览通过不保证确认时无并发冲突 |
| 独立EXE、无环境、在线体验 | 交付硬约束，不能相互替代 | 离线分发核对内置运行时与首次启动；在线核对公网和长期URL | [交付](templates/delivery/business-release.md)，Docker源码包不能称无需环境EXE |


三维为措辞精度、规模/SLO、候选模板。规模列是讨论起点，最终分水岭由测量或硬约束决定。

**前置阶段判断**：先读[来源/阶段契约](templates/requirements/stage-and-contract.md)。表中「正式版/后续/可选」不自动成为本期交付；无账号、共享状态或后端业务写入的试玩可完全本地运行。使用最终实现作为经验，不倒推初版必须采用同样基础设施。

| 需求词 | 类型与澄清 | MVP / 升级信号 | 路由 |
| --- | --- | --- | --- |
| 秒开、无感 | 模糊，拆首屏、状态切换、提交反馈 | 少量访问先懒加载和校时。状态同步挤占网关且要求 1 秒内时评估共享推送 | 前端 + 后端 |
| SSE、WebSocket、1 秒切换 | 精确候选/指标，确认方向和计时点 | 单向广播选 SSE。双向高频协同需会话顺序和恢复协议，评估 WebSocket | 后端状态流 |
| 防重、防超卖；唯一键、幂等 | 混合，定义身份、资源、请求键和成功语义 | 小规模先单事务。热点排队占预算再批处理。持续并发写拥塞评估行锁数据库 | 分配模板 |
| 500 同时抢 100、P99 | 精确，区分连接、到达率、成功提交和错码 | 每档均测容量、延迟、错误。超预算且证据指向跨进程时合批，受数据库写上限时评估分区 | ADR 0002 |
| 实时协同 | 模糊，区分状态广播和多人编辑 | 单资源读状态可轮询。多人同时编辑才评估版本冲突处理或 CRDT | 前端状态 |
| 大量导出、万级 CSV | 混合，确认筛选、权限与内存 | 小结果可同步。接近超时、内存预算或万级时优先异步流式和任务查询 | 后端运维 |
| 多角色、离线核销 | 模糊，确认离线只是待核验还是可放行 | 浏览器双入口+同一鉴权。需不可逆离线放行时单独设计授权范围、冲突和撤销规则 | 前端与后端 |
| 免费云、关机仍在线 | 约束，核对冷启动和持久化 | 体验用独立计算与持久库。有硬 SLA 时按实测与预算重新选型 | ADR 0001 |

| 必须采用、建议、可选、交付条款 | 标记硬约束、候选和选配；不同章节冲突单列，不用推断覆盖硬约束 | 等价替代需确认。技术达标与行为达标分别追踪 | ADR 0001 + 偏离记录 |
| iOS/Android、微信、切后台、弱网 | 平台与生命周期约束 | Web、模拟器和真机证据单列。验收校时误差、恢复与断线重连 | 前端状态 |
| 消息通知、短信、订阅 | 先确认选配、授权、费用及是否要求实际送达 | 使用持久任务处理重试与去重；外部未配置标为未联调 | 后端运维 |
| 源码、无授权费、备份 | 交付与恢复约束，不默认等价于零云成本 | 核对许可、干净构建及恢复演练。有 SLA 时记录 RPO/RTO | ADR 0001 + 运维 |

模板入口位于 [frontend](templates/frontend/README.md)、[backend-concurrency](templates/backend-concurrency/README.md)。未给具体规模时，记录峰值并发、到达速率、资源热点、载荷大小、成功时延及容错预算，分层压测。


验收记录格式：来源/原句 → 条款类别 → 规模/SLO → 推荐与备选 → 偏离及确认 → 环境/版本 → 测量起止/阈值 → 证据链接与判定。判定采用通过、部分覆盖、未测、未通过。目标规模与低一档复测分别写。

## 实时 Web 三维路由补充

三维坐标为 **措辞类型 × 量级/风险分水岭 × 模板**。下面数字是新项目排查起点，不是已证明容量或自动升级阈值；用户硬SLO优先。无规模信息时先问/测，不能仅凭关键词上全套。

| 自然语言/精确词 | 需求类型与澄清 | MVP简配 → 分水岭/大规模候选 | 模板 |
| --- | --- | --- | --- |
| 秒开、不卡、跟手 | 模糊；首屏/反馈/FPS/RTT分开 | 单入口缓存资源与即时反馈；目标60FPS意味着16.7ms预算，超过需剖析。首屏按目标设备测，不强定所有页面1秒 | [前端](templates/frontend/realtime-design.md) |
| WebSocket、多人实时移动 | 精确候选；双向频率/人数/区域 | 约1–10活跃房先单进程测；到10/50/100房做阶梯，不自动认定单机可用。CPU、loopP99、带宽任一超预算再分房/分区 | [ADR0003](adr/0003-realtime-web.md)、[实时模板](templates/backend-concurrency/realtime.md) |
| 实时协同、一起编辑 | 模糊；光标状态还是不可丢操作 | 光标最新覆盖；笔画/编辑需事件ID与恢复；2人同时改同对象即有冲突风险，不必等高并发才评估CRDT/OT或权威顺序 | [实时模板](templates/backend-concurrency/realtime.md) |
| 高并发、P99、千人在线 | 混合；连接/活跃房/写入率不同 | 先测峰值写入与100→500→1000等计划档位；这些是目标档，不是原游戏实测。超过排队/失败预算再拆缓存、队列、房间或数据库 | [容量记录](templates/backend-concurrency/capacity-plan.md) |
| 防重/防超卖、幂等键 | 混合；不可逆写 | 哪怕2个竞争请求也须数据库唯一约束/原子扣减；高写锁等待再分区/行锁库，不能等流量大才保证正确性 | [分配](templates/backend-concurrency/allocation.py)、[账本](templates/backend-concurrency/settlement.py) |
| 再来一把、退出重登仍保存 | 模糊行为；公开房/轮次/事实边界 | 从第一轮就分roundId与sessionId；出现重试/断网即需幂等。多节点时加单写者目录与恢复 | [房间模板](templates/backend-concurrency/room-flow.md) |
| 海量导出、十万行 | 模糊+规模；结果行数/字节/权限 | 小文件同步；约1万行先测内存/时限，接近预算即流式/异步任务；10万+不以单次内存全量查询为默认 | [业务后端](templates/backend-concurrency/README.md) |
| 手机电脑、横屏、键盘跟着转 | 平台约束 | 首个目标手机即需真机；CSS适配后仍检系统键盘/全屏/触控，不以平板通过替代手机 | [前端](templates/frontend/realtime-design.md) |
| 真3D、Unity、模型厚度 | 视觉目标/技术指定 | 少量程序化模型比较Three.js/Canvas；大量骨骼/编辑器管线/原生平台比较完整引擎；指定Unity先确认硬条款，不能默换 | [选型ADR](adr/0003-realtime-web.md) |
| 跨入口同账号、旧密码 | 一致性硬行为 | 首两个入口即统一身份源；任何重名冲突禁止按昵称合并。跨区域/多库时需受控映射与迁移证据 | [实时后端](templates/backend-concurrency/realtime.md) |
| 永久链接、免费服务器 | 可用性/成本意图 | MVP可低成本常驻实例；硬SLA、节点故障恢复或预算超限时评估高可用，不用临时隧道承诺长期服务 | [交付](templates/delivery/realtime-release.md) |

不要把既有预约案例的20ms合批/连接池32，混成游戏40ms广播/HTTP2会话的统一参数。每次选择写What/Why/How、现实备选、代价、禁用条件与复验信号。

## 本地原型与规则触发补充

| 自然语言 | 阶段/风险分水岭 | 模板/验收 |
| --- | --- | --- |
| 人机试玩、无需注册、同浏览器存档 | 当前离线原型可DOM/Canvas+本机存储；正式跨端/经济可信时才加权威服务 | [本地互动](templates/frontend/local-game-contract.md) |
| 弹性变形、小星星、大字反馈 | 先验视觉/音频，不代表真3D；「看见侧面厚度」才单列真空间约束 | [本地互动](templates/frontend/local-game-contract.md)、[3D设计](templates/frontend/realtime-design.md) |
| 正式版、后续可加、原型起点可调整 | 从第一个条款就区分阶段与参数；不用单个未来词强上完整服务栈 | [阶段契约](templates/requirements/stage-and-contract.md) |
| 首次领用唯一、每日一次、保存后刷新 | 即使低流量也须幂等/日界/恢复；原型本机验证不等于正式身份和服务端时钟 | [功能契约](templates/frontend/local-game-contract.md)、[业务事务](templates/backend-concurrency/README.md) |

## 多角色流程组合

“秒开、大目录、并抢、重复提交”先拆读写、身份基数、冲突代价与成功正文速率。单机低写量先用事务与有限快照，多机写入或尾延迟超过目标时验证共享存储与背压。见[专项矩阵](https://github.com/mlt519666/workflow-engineering-playbook/blob/13905505acc1db90ed2a61a7f8fee34df8c777cb/prd-trigger-matrix.md) 和 [计量案例](cases/workflow-transfer.md)。
