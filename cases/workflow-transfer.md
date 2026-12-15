# W01 · 读取吞吐的计量边界

需求为验证大目录读取速率以及竞争正确性。基线 6f03f44 加入成功正文计量，三轮 Windows / Python 3.12 / SQLite 回环，每轮同一身份 10 并发读 60 次，全部成功。每轮 75,999,180 字节，38.478–40.123 MiB/s，P99 453.42–464.46 ms。每轮另用 50 个身份竞争一个名额，1 成功、49 预期冲突。早期有无效响应，另见[完整对照与复算边界](https://github.com/mlt519666/workflow-engineering-playbook/blob/13905505acc1db90ed2a61a7f8fee34df8c777cb/evidence/results.md)。

What 记录每次成功读取的实际字节。Why 状态冲突和短错误体会扭曲吞吐比较。How 按整批墙钟计算，不将所有尝试计为成功。样本小，P99 等于最大值。未测公网、跨栈或多机。参阅 [ADR](../adr/0013-workflow-transfer.md)。
