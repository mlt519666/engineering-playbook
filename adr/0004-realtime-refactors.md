# ADR 0004 · 从症状到分层重构

状态：来源案例已实施，效果范围见案例证据；不是同条件A/B。

| What / Git证据 | Why：Before痛点与权衡 | How：After与复用场景 |
| --- | --- | --- |
| [6d4d94f](https://github.com/mlt519666/pig-ong/commit/6d4d94f) 实时面迁广州 | 高频请求绕远业务链路；拆分增加运维与签名边界 | Node权威房间、私网控制回写、检查点；区域聚集的实时互动优先，全球用户需区域目录 |
| [f130872](https://github.com/mlt519666/pig-ong/commit/f130872) 运动帧裁剪 | 每socket重复发场地和序列化浪费；需要兼容新旧客户端 | 同批缓存序列化，运动帧省静态字段；多人房间/协作状态流 |
| [c5f4a20](https://github.com/mlt519666/pig-ong/commit/c5f4a20) 保留技能边沿 | 网络突发只留最后包会吞点击 | 方向覆盖，技能合并，过期与限流；适用于可合并状态，笔画/交易需可靠事件队列 |
| [f22df5c](https://github.com/mlt519666/pig-ong/commit/f22df5c) HTTP2中继复用 | 重复建连与断线影响建房；重试可能重复副作用 | 合并建连、健康探测、幂等建房/开赛；后续[c660e72](https://github.com/mlt519666/pig-ong/commit/c660e72)、[dc9bd06](https://github.com/mlt519666/pig-ong/commit/dc9bd06)处理冷连接与慢流隔离 |
| [21929f9](https://github.com/mlt519666/pig-ong/commit/21929f9) 结算与表现解耦 | 等落库会卡住终局；先报成功又有一致性风险 | 先权威胜负，保存中继续动画，确认后已保存；适用于非记账的结果表现 |
| [fdfdb7b](https://github.com/mlt519666/pig-ong/commit/fdfdb7b) 回弹不扩碰撞壳 | 粗壳防穿模但空气间隙明显；强Q弹可能增几何穿插 | 轮廓接触与视觉挤压弹簧分离，保留冲量；可变形交互对象 |
| [036de3f](https://github.com/mlt519666/pig-ong/commit/036de3f) 触屏像素预算 | 高DPR渲染负担与反复阵容建模 | 自适应分辨率、稳定窗口再升档、模型复用；GPU受限互动前端 |
| [8092850](https://github.com/mlt519666/pig-ong/commit/8092850) 横屏输入面板 | CSS转向未解决系统键盘与选项 | 可视视口和输入坐标配套，必要时输入面板对齐系统；手机Web/H5，仍需真机 |
| [93aff80](https://github.com/mlt519666/pig-ong/commit/93aff80) 统计口径变化 | 仅大赛计分变更为含好友房，旧文案/回归会漂移 | 统计持久结算、总榜与分榜校验、六模式回归；报表口径升级 |
| [9b4cd52](https://github.com/mlt519666/pig-ong/commit/9b4cd52) H5认证隔离 | 嵌入端第三方Cookie限制，账号仍须共用 | 内存Bearer、独立代理、短期签名WS、伪造拒绝测试；嵌入H5 |

参数不能脱离其Git基线。重构只改定位到的层；网络优化不准删除动画、改摩擦或覆盖保存造型来冒充性能改善。早期开发文档中轮询/碰撞参数已过时，复盘应交叉核验源码、迁移、Git与实测报告。
