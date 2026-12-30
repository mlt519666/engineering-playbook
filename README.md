# Engineering Playbook

[手机操作与触屏回放](cases/phone-practice.md) · [ADR 0028](adr/0028-phone-practice.md)

[实操教学与工位校验](cases/guided-store.md) · [ADR 0027](adr/0027-guided-store.md)

[轮询与账号切换](cases/save-session.md) · [ADR 0026](adr/0026-save-session.md)

[服务动作与销售归属](cases/staff-sales.md) · [ADR 0025](adr/0025-staff-sales.md)

[拿样与成交](cases/accepted-offer.md) · [ADR 0024](adr/0024-accepted-offer.md)

[场景触发与章节推进](cases/scene-story.md) · [ADR 0023](adr/0023-scene-story.md)

[双人设施互动](cases/paired-visits.md) · [ADR 0022](adr/0022-paired-visits.md)

[逐项确认与一次交付](cases/ordered-lines.md) · [ADR 0021](adr/0021-ordered-lines.md)

[在途与陈列库存](cases/delivery-inventory.md) · [ADR 0020](adr/0020-delivery-inventory.md)

[第一人称工位连续性](cases/continuous-view.md) · [ADR 0019](adr/0019-continuous-view.md)

[直接操作与拖动验收](cases/spatial-commit.md) · [ADR 0018](adr/0018-spatial-commit.md)

[交接状态与动画恢复](cases/timed-handoff.md) · [ADR 0017](adr/0017-timed-handoff.md)

[逐件交付与整单支付](cases/batch-custody.md) · [ADR 0016](adr/0016-batch-custody.md)

[可达性与布局修订](cases/layout-revision.md) · [ADR 0015](adr/0015-layout-revision.md)

[分段履约与余额释放](cases/partial-release.md) · [ADR 0014](adr/0014-partial-release.md) · [事务工作流](templates/backend-concurrency/transactional-workflow.md)

## 三端业务与轻互动增量

2026-12-14 按[三端来源项目](https://github.com/mlt519666/charity-management-system#architecture--playbook)的依赖、事务实现和Git记录补充[案例](cases/three-portal-interaction.md)、[技术比较ADR0005](adr/0005-three-portal-stack.md)、[表单与3D前端](templates/frontend/business-scene.md)、[事务工作流](templates/backend-concurrency/transactional-workflow.md)和[交付模板](templates/delivery/business-release.md)。已有经验持续保留，采用时通过PRD三维路由匹配。

```text
adr/0005-three-portal-stack.md
cases/three-portal-interaction.md
templates/frontend/business-scene.md
templates/frontend/scene-budget.mjs
templates/backend-concurrency/transactional-workflow.md
templates/backend-concurrency/mysql-workflow.sql
templates/backend-concurrency/JdbcAllocation.java
templates/backend-concurrency/JdbcAllocationCheck.java
templates/delivery/business-release.md
```

量化收益分理论像素、历史单点功能观测和待测容量。源案例未测并发吞吐、P99或字节速率，不把另一项目的压测结论移用。Skill保存路由与红线，本库保存完整模板与证据。

本轮[模板验证记录](cases/three-portal-template-validation.md)包含8项Node检查、2项既有SQLite账本测试及隔离MySQL的竞争/幂等/回滚验证。JDBC模板只提供事务机制，调用方仍须实现鉴权、限流、错误映射及备份。运行步骤见事务工作流模板。

供人阅读、评审和维护的架构经验库。从 [来源项目](https://github.com/mlt519666/shiji-reservation#architecture--playbook) 提炼，示例使用通用资源、配额和凭证。

2026-12-14 增补[猪猪 ONG 案例](cases/pig-ong.md)及[Git重构复盘](adr/0004-realtime-refactors.md)。本库维护详细文档与最小骨架；Agent Skill只负责触发、决策与索引。[原实时专项库](https://github.com/mlt519666/realtime-web-playbook)保留历史快照，后续新经验优先汇入本库。

## 实时 Web 增量模块

```text
adr/
  0003-realtime-web.md          # What/Why/How、横向比较与禁用条件
  0004-realtime-refactors.md    # Git演进与重构
cases/pig-ong.md                # 基线与证据边界
templates/
  architecture-readme.md       # 双向关联区块
  frontend/
    realtime-design.md         # 视觉/状态规范与Before/After
    tokens.css
    async-state.mjs            # 迟到请求门控与状态反馈
  backend-concurrency/
    realtime.md                # 分层、缓存、锁、限流、参数
    room-flow.md
    capacity-plan.md
    realtime-primitives.mjs     # 有界状态与动作边沿
    settlement.py              # 幂等账本事务
  delivery/realtime-release.md
prd-trigger-matrix.md           # 措辞×量级/风险×模板
agent-skills/
  engineering-architecture/SKILL.md
  realtime-web-experience/SKILL.md
scripts/bootstrap-repo.sh       # git + gh建库
MAINTENANCE.md                  # 默认复用与增量协议
.github/workflows/validate.yml
```

已有仓库普通增量提交，不重复建库。另一账号初始化时，审查脱敏后运行 `bash scripts/bootstrap-repo.sh OWNER [REPOSITORY]`；需git、已登录gh与提交身份，已有origin或脏工作区则停止，不force push。当前电脑没有gh/Bash，未执行建库脚本；现有仓库使用普通Git更新。CI配置在Linux检查Shell语法，结果以运行记录为准。

运行 `node --test templates/frontend/async-state.test.mjs templates/backend-concurrency/realtime-primitives.test.mjs` 与 `python -m unittest discover -s templates/backend-concurrency -p test_settlement.py`。本轮6项Node、2项Python检查通过；32次竞争重复结算只入账一次，是正确性检查而非容量压测。

`agent-skills/`可安装到`~/.codex/skills/`。新项目默认参考依靠本机个人指令与Skill；不会监听其他机器。完成后按[维护协议](MAINTENANCE.md)回填验证过的结论，无需默认引入所有组件。

[本次模板验证与失败修复记录](cases/playbook-validation-20261214.md)。

新增[猪猪ONG原始v0.1需求试跑](examples/pig-ong-prd-replay.md)：冻结原文35条，区分当期试玩/未来正式版/可选增强与原型参数。已据此修正“所有MVP默认配后端数据库”和遗漏业务功能验收的路由；`python scripts/check-prd-replay.py`检查来源与覆盖完整性，不冒称产品真机验证。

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

## 资源释放与审核退回

[离散时段本地验证](cases/reviewable-capacity.md)与[ADR 0006](adr/0006-reviewable-capacity.md)补充可退回状态的并发验收。

[周期分配与原生客户端测试分层](cases/local-workflow-matrix.md) · [ADR 0007](adr/0007-atomic-series.md)

[三方累计净额分配](cases/monotone-allocation.md)与[取整边界](adr/0008-cumulative-allocation.md)。

[多角色批读与 HTTP 回环验证](cases/scoped-dashboard-http.md) · [受限快照选择](adr/0009-scoped-snapshot.md)。

[大目录扩容与分页验证](cases/directory-scale.md) · [ADR 0010](adr/0010-directory-scale.md)

[公开体验与共享账号隔离](cases/isolated-visitor.md) · [ADR 0011](adr/0011-visitor-scope.md)

[有限邀约与唯一接单](cases/bounded-offers.md) · [ADR 0012](adr/0012-bounded-offers.md)

## 多角色流程专项库

[触发路由](https://github.com/mlt519666/workflow-engineering-playbook/blob/13905505acc1db90ed2a61a7f8fee34df8c777cb/prd-trigger-matrix.md) · [前端演进](https://github.com/mlt519666/workflow-engineering-playbook/blob/13905505acc1db90ed2a61a7f8fee34df8c777cb/templates/frontend/README.md) · [并发骨架](https://github.com/mlt519666/workflow-engineering-playbook/blob/13905505acc1db90ed2a61a7f8fee34df8c777cb/templates/backend-concurrency/README.md) · [测量案例](cases/workflow-transfer.md) · [ADR 0013](adr/0013-workflow-transfer.md)

[离线试玩与激励回执边界](cases/preview-reward-boundary.md)

[网页试玩分段验收与备用入口](cases/preview-region-checks.md)

[高成本操作的独立教学](cases/isolated-practice.md)

[真实工位教学与触屏验收](cases/live-station-guide.md)

[手机预览的临时分发与保存边界](cases/mobile-trial-delivery.md)

[弱网启动资源重试](cases/mobile-boot-retry.md)

- [角色服装破面与远近档检查](cases/character-skinning-review.md)
- [3D 店铺的首屏资源、库存和可视空间](cases/storefront-assets-and-stock.md)
- [3 秒内轻量 3D 进店、高清接续与陈列细修](cases/first-playable-floor.md)

[陈列与顾客占用](cases/stock-and-basket.md) · [ADR 0030](adr/0030-stock-and-basket.md)

[模拟经营中的跨日复购](cases/repeat-sale.md)

[嵌套实例合并与同帧对照](cases/nested-instances.md)

[每日目标按顾客付款计数](cases/paid-item-goals.md)

[骨骼角色远景索引与验收](cases/index-only-lod.md)

[室内合批与无扩展设备](cases/interior-draw-budget.md)

[显存预算、贴图压缩与低配 WebGL 稳定性](cases/vram-texture-low-end.md)

[后场动线迁移、可合批倒角家具与多楼层切层回收](cases/backhouse-bevel-multifloor.md)

[教程后体验与进度恢复](cases/post-tutorial-trial.md)

[弹窗重开时保护商品预览](cases/dialog-reopen-preview.md)

[H5 发布模型与启动分卷验证](cases/h5-glb-startup.md)

[展示权限与成交明细](cases/preview-and-settlement.md) · [ADR 0031](adr/0031-preview-and-settlement.md)

[回包丢失与游客存档](cases/lost-reply-and-guest-save.md) · [ADR 0032](adr/0032-lost-reply.md)

[双人界面评审与局部验证](cases/scoped-ui-review.md) · [ADR 0033](adr/0033-scoped-ui-review.md)
