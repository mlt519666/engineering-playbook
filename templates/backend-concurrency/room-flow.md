# 多端房间状态模板

```mermaid
stateDiagram-v2
  [*] --> Waiting
  Waiting --> Active: 主机开赛，revision成功，创建roundId
  Active --> ResultKnown: 权威模拟判定终局
  ResultKnown --> Saving: 写入待确认记录
  Saving --> Saving: 响应丢失或失败，按幂等键重试
  Saving --> Saved: 事务确认
  Saved --> Waiting: 同模式再来一把，房间与成员保留
  Saved --> [*]: 退出
```

展示层在 ResultKnown 可播放终局，但未获确认不可写「已保存」。提前点重开只记准备意图，满足门槛再推进。每轮消息带roundId和序号；不要只按公开roomId丢弃/接受旧消息。

服务端以稳定accountId绑定席位与轮次造型快照；客户端队友编号按开局阵容固定。模式改变需遵循产品约定；本案例另建房并重新邀请。离开、断线、退出账号与比赛失败不是同一状态。

结算唯一键建议 `(roundId, accountId)`。奖励与结果在同一事务确认，重复保存返回已完成状态。不要只用内存Set去重跨重启奖励。
