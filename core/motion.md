## 4. 动效规范

### 4.1 五条原则（MO-01~MO-05）

- **有目的**：每个动效都要能回答「删掉它用户会丢失什么信息」，答不出来就删。（MO-01）
- **克制**：同屏争夺注意力的动画最多两个；列表滚动、首屏加载不做装饰动画。（MO-02）
- **可选**：必须受系统「减弱动态效果」开关控制（`prefers-reduced-motion`）。（MO-03）
- **真实**：运动方向与物理预期一致——弹窗从触发点生长、卡片从点击处展开，不用「从屏幕外飞入」。（MO-04）
- **连续性**：常规过渡不超过 500ms；状态清楚时可直接切换。加载循环周期与请求耗时另计。（MO-05）

### 4.2 参数基线（MO-06~MO-08）

**时长五档**

| 档位 | 时长 | 场景 |
|---|---|---|
| 即时反馈 | 100–150ms | 按压、勾选、开关、颜色变化 |
| 微交互 | 150–200ms | 图标切换、hover、指示条 |
| 常规过渡 | 250–300ms | 弹窗、抽屉、卡片展开、Toast |
| 大面板/整页 | 350–500ms | 页面转场、全屏切换 |
| 氛围动效 | ≥ 500ms | 启动、空状态引导（可循环，可延迟） |

**曲线（值均见 §1.6）**

| Token | 用途 |
|---|---|
| `--ease-standard` | 通用位移、尺寸变化 |
| `--ease-decelerate` | 进场（元素出现） |
| `--ease-accelerate` | 退场（元素离开） |
| `--ease-emphasized` | 弹窗、抽屉、卡片展开 |
| `--ease-soft-spring` | 轻微回弹（仅用于 scale/位移，不用于透明度） |

- 进场优先减速，退场优先加速；按 §4.3 的空间关系和场景选曲线，简单页面无须凑齐曲线。（MO-06）
- 弹性（spring）只在手势本身带惯性时使用：甩出、上滑关闭、拖拽松手。回弹次数 ≤ 1 次。（MO-07）
- 同屏多个元素入场，每项延迟 40–80ms，最多 5 项；超过 5 项改为整组入场。（MO-08）

### 4.3 分场景标准动效（MO-09~MO-35）

| 场景 | 时长 | 曲线 | 变化属性 | 约束 | 条款 |
|---|---|---|---|---|---|
| 按钮 hover | 160ms | standard | 背景色 / 描边 | 只变颜色，不位移 | MO-09 |
| 按钮按下 | 120ms | accelerate | `scale(0.98)` | 位移 ≤ 2px | MO-10 |
| 开关切换 | 200ms | standard | 滑块 translateX + 轨道色 | 必须可中途反向 | MO-11 |
| 勾选框 | 150ms | decelerate | 勾选路径描边绘制 | 不做缩放弹跳 | MO-12 |
| Tab 指示条 | 200ms | standard | translateX（宽度用 scaleX） | 与内容切换同步 | MO-13 |
| 弹窗进场 | 250ms | emphasized | opacity + scale(0.96→1) + translateY(8→0) | 退场 200ms | MO-14 |
| 抽屉进出 | 300 / 250ms | emphasized | translateX | 支持 Esc 中断 | MO-15 |
| 底部弹窗 | 300 / 250ms | emphasized | translateY + 遮罩 opacity | 支持手势拖拽关闭 | MO-16 |
| 页面转场 | 350–400ms | standard | opacity + 轻微 translateY | 不做 3D 翻页 | MO-17 |
| Toast | 150ms 进 / 200ms 出 | decelerate / accelerate | opacity + translateY(8) | 停留 2s | MO-18 |
| 骨架屏 | 1200–1600ms 循环 | ease-in-out | opacity 0.4↔1 或渐变位移 | 不得闪烁 | MO-19 |
| 加载旋转 | 1000–1500ms 循环 | linear | rotate | 恒速，不加速 | MO-20 |
| 列表入场 | 每项 40–80ms 错峰 | decelerate | opacity + translateY(8) | ≤ 5 项 | MO-21 |
| 错误抖动 | 300ms | standard | translateX ±4px × 2 | 仅用于表单错误 | MO-22 |
| 展开/收起 | 250ms | standard | `grid-template-rows` 过渡，内容淡入延迟 50ms | 禁止动 `height` | MO-32 |
| 数字变化 | 400ms | standard | 滚动切换，位数不变时对齐小数点 | — | MO-33 |
| 图标状态切换 | 200ms | standard | 形态过渡 | 不做独立弹跳 | MO-34 |
| 拖拽跟手 | — | — | 位移 1:1 跟手（无缓动） | 松手后才接惯性；跟手阶段禁止加 easing | MO-35 |

### 4.4 实现约束（MO-23~MO-27）

- 位移与淡入优先 `transform` / `opacity`，允许小范围颜色、描边、阴影或路径变化。仅当展开需要推动相邻内容时可用 MO-32 的 `grid-template-rows`；检查重排和中断，卡顿则直接切换。避免逐帧改宽高或定位。（MO-23）
- 单帧 16ms（60fps）；同屏同时运行的动画 ≤ 3 个；列表虚拟滚动时关闭入场动效。（MO-24）
- `will-change` 只在动画即将发生前加、结束即移除，禁止全站常驻。（MO-25）
- 动画必须可打断：连续手势与弹窗关闭不得等动画播完才响应；用 transition 而非 keyframes 处理可逆动效。（MO-26）
- 动画结束时不得留下残影：`opacity:0` 的元素要 `visibility:hidden` 或卸载。（MO-27）

### 4.5 无障碍降级（MO-28~MO-30）

```css
/* MO-28：此块必须出现在任何含动效的交付物中 */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- 禁止频率 > 3Hz 的闪烁；禁止大范围视差与持续运动背景。（MO-29）
- 动效不得作为唯一的信息载体：状态变化必须同时有颜色/文案/图标变化。（MO-30）

### 4.6 动效禁止清单（MO-31）

1. 全站所有交互用同一条曲线、同一个时长。
2. 给列表滚动加缓动或惯性。
3. 页面初次加载做元素逐个飞入的「PPT 动画」。
4. 回弹超过 1 次、或对文字/图标做弹性缩放。
5. 常规过渡超过 500ms（MO-19、MO-20 的加载循环除外），或阻塞下一步操作。
6. 用动效掩盖加载慢（动画播完数据还没到）。
7. 装饰性粒子、光斑、跟随鼠标的拖尾出现在业务页面。
8. 悬停时元素大幅位移/放大（> 4px 或 > 1.05 倍）。
9. 无 `prefers-reduced-motion` 适配。
10. 用 `setTimeout` 串行动画代替 transition/animation 编排。
