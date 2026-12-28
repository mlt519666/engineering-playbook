# WebGL 构建期贴图压缩、低配显存限幅与上下文恢复句柄隔离

2026-12-28。基线 463a9be，见[实现与校验脚本](https://github.com/mlt519666/huajian-boutique/commit/8fc0e04)。

## 取舍

- **构建期 `EXT_texture_webp`**：源模型保持原格式不动，打包时按材质槽位分类。`normalTexture`、`metallicRoughnessTexture`、`occlusionTexture` 走无损 WebP，`baseColorTexture` / `emissiveTexture` 按是否含有效透明通道选择高质量有损 WebP，仅在字节严格缩小时替换，并在轻量加载器补齐 `extensions.EXT_texture_webp.source` 解析。
- **低配显存限幅与隔离释放**：卖场低配角色加载后将 `_lod1` 贴图缩放至上限并立即调用 `ImageBitmap.close()` 释放解码位图；独立 360° 检视器默认低配轻量并提供手动高清切换，切人或关闭时释放 GLB 缓存及 `renderLists`。
- **上下文恢复句柄隔离**：Three.js 在 `webglcontextrestored` 重建渲染内部状态时不会解绑旧对象上的 `dispose` 监听器，后续清理或重建会向新上下文误发 `deleteBuffer` / `deleteTexture` / `deleteVertexArray`，触发 `GL_INVALID_OPERATION (1282)`。改为恢复时不主动释放旧批次/反射目标，同时在首次恢复后按 `isBuffer` / `isTexture` / `isVertexArray` 等拦截跨上下文无效删除。

## 验收与边界

- 30 个发布 GLB 86 张贴图由 14,904,198 降至 6,584,438 字节（-55.8%），30 个 GLB 总计 63,982,216 → 49,824,136 字节，完整 ZIP 由 43,642,010 降至 35,394,815 字节，启动 ZIP 12,809,557 字节，图鉴分卷 11,887,682 字节。
- 数据贴图逐像素一致，颜色贴图可见像素 RGB PSNR > 33.3 dB、Alpha PSNR > 58.7 dB；双加载器解码 449 个网格与独立启动包登录均通过。
- Edge 844×390 软渲染低配模拟下，1F 常驻场景贴图显存由 66.2 MiB 降至 51.59 MiB，多楼层往返返 1F 稳态由 72.44 MB 降至 53.56 MB（往返零增长），双轮上下文丢失/恢复 `glError=0` 且零 `INVALID_OPERATION` 警告，图鉴关闭后已缓存模型归零。
- 边界：未替代 Android/iOS 真机 GPU（ETC2/ASTC）、真机帧率与温升测试。
