# 双端界面模板

**What**　共享视觉基础，顾客端按任务呈现单一主操作，工作人员端按角色呈现模块，用详情页承接复杂任务。

**Why**　早期平铺后台需要跨表单寻找操作，登录和顾客样式也有差异。模块化后减少同时出现的操作。代价是多一次进入模块，重复任务应保留选中场次与筛选状态。

**How**　使用页面骨架、业务组件和独立数据层。统一间距、字重、颜色角色，避免并列多个主按钮。正文使用正常字重，数值用易读字体；强调图标用于导航，错误色同时写明原因。竖屏验证滚动、长标题、焦点恢复与安全区。

| Before → After | 优先场景 |
| --- | --- |
| 后台平铺 → 角色模块网格与独立工作区 | 低频多模块管理；高频列表可提供直接入口 |
| 登录样式分散 → 共用入口，服务端分流 | 顾客和运营共享同一部署 |
| 详情与提交挤在一起 → 海报、门店、场次、确认、凭证 | 移动端预约与到店 |
| 高频刷新 → 共享推送与本地倒计时 | 多人观察同一状态 |

状态模板：Loading 保留布局并阻止重复提交；Empty 区分未配置、无记录和已满；Error 区分离线、限流、失败和结果未知；成功显示服务端凭证。乐观更新仅用于可逆的个人偏好，失败后回滚。库存分配、扣分、支付和核销必须等待权威结果。旧请求和旧资源消息不可覆盖当前界面。

最小状态映射（可替换 resource）：

```js
function actionState({ loading, pending, error, resource, receipt }) {
  if (pending) return { label: "处理中", disabled: true };
  if (loading) return { label: "加载中", disabled: true };
  if (error) return { label: "重新查询", disabled: false };
  if (receipt) return { label: "查看凭证", disabled: false };
  if (!resource?.available) return { label: "暂不可用", disabled: true };
  return { label: "提交申请", disabled: false };
}
```
## 三端表单与业务场景增量

遇到复杂登录、搜索侧栏、公开回放或3D场景与表单共存时，按[业务场景设计](business-scene.md)读Before/After、状态和禁用条件。通用旧请求门控仍使用 async-state.mjs，场景像素和配乐相位参考[scene-budget.mjs](scene-budget.mjs)。
