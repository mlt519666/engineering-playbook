# 0013 · 区分成功数据速率与请求完成率

采用，适用于有异构响应的批量读取。依据 [W01](../cases/workflow-transfer.md)。

- What 并列报告尝试 RPS、成功正文 MiB/s、分位与状态分布。
- Why 单看 RPS 会奖励快速失败。固定样例大小乘请求数无法处理响应差异。
- How 在客户端校验成功后累加实际字节，除以整批秒数及 1048576。网络开销、压缩和解码层另列。流式无限响应改用固定时间窗与首字节时间。
- 复用 [专项库测量与模板](https://github.com/mlt519666/workflow-engineering-playbook/blob/13905505acc1db90ed2a61a7f8fee34df8c777cb/README.md)。原始业务负载留在授权工程。
