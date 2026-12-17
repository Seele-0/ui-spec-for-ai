# UI Spec for AI

**让 AI 生成的界面经得起实际操作。** 在需求中写明用户要完成的动作，按条款选择组件和动效，用可复现的步骤验收。

<!-- stats -->191 条编号规则 · 41 项验收 · 3 个 DawnUI 交互示例<!-- end -->

[精简版](spec-lite.md) · [完整规范](spec.md) · [示例源码](examples/index.html) · [DawnUI 接入](integrations/dawnui/README.md) · [生成技能](skills/ui-generate/SKILL.md) · [审查技能](skills/ui-review/SKILL.md)

## 先试一次失败回滚

下载项目，双击打开 `examples/index.html`。先点「模拟下次保存失败」，再打开发货提醒。开关应先响应，再恢复为关闭；点「重新保存」后应保留开启。切到另外两个示例，可以用键盘排序、按住加号直到限购上限。

![通知开关的基础版与规范版](examples/switch.png)

| 任务 | DawnUI 参考 | 规范版的验收动作 |
|---|---|---|
| 通知开关 | Optimistic Switch | 保存期间反向操作，核对最后意图与回滚（CP-21、MO-26） |
| [订单排序](examples/sort.png) | Sort Header | 连按两次表头，核对焦点、实际行序和方向（CP-26、A-03） |
| [数量步进](examples/stepper.png) | Detent Stepper | 长按加速，松手或失焦停止，达到上限后反向一步（MO-33、MO-28） |

以上对照由本项目编写，使用模拟数据。若要直接操作 DawnUI 上游实现，按[接入说明](integrations/dawnui/README.md)生成本地原组件对照页。上游采用非商业许可，商业复用须先获得作者许可。

## 直接给 AI 使用

上传 [spec-lite.md](spec-lite.md) 用于日常生成，或上传 [spec.md](spec.md) 获取完整令牌、组件状态和动效规则。无需安装依赖。示例请求：

> 沿用现有主题实现订单页。用 §4.7 的 Sort Header 作为交互参考，点击金额列后保留焦点；开启减弱动态效果时直接重排。说明哪些来自上游、哪些独立实现，按 CHK-06、CHK-29、CHK-30、CHK-33 给出操作证据。未运行的项目标「尚未验证」。

**MUST** 保护关键路径、可访问性与错误恢复。**SHOULD** 可说明理由后调整。**PRESET** 随场景替换：[数据后台](presets/dashboard.md)、[移动任务](presets/mobile.md)、[长文](presets/editorial.md)、[品牌官网](presets/landing-page.md)。已有项目的设计系统优先于默认预设。

## 在项目中使用技能

将需要的整个技能目录（包含 references/）复制到目标项目的 `.agents/skills/` 下，保留目录名。两者可独立使用。只需文档的项目可以直接把规范放进仓库，用 [§9 提示词](core/prompts.md) 引用。

- `$ui-generate 按现有组件库实现通知设置，按 DawnUI 的 Optimistic Switch 处理异步失败。`
- `$ui-review 评审订单页，优先复现键盘焦点丢失和减弱动态效果下的排序问题。`

## 修改与验证

编辑 [core](core/)、[presets](presets/) 和 [DawnUI 映射](integrations/dawnui/components.json)。完整规范、精简版、技能参考、示例中的映射和本页数量由构建脚本同步。使用 Node.js 20+：

```sh
npm run build
npm run check
```

以上两项无需安装依赖。浏览器验证另需：

```sh
npm ci
npx playwright install chromium
npm test
```

若已有 Chrome，可跳过安装 Chromium，在 macOS/Linux 运行 `UI_BROWSER=chrome npm test`。添加 `UI_SCREENSHOTS=1` 可刷新三张示例截图。脚本检查 320、375、768、1440px 的页面宽度，浅色与暗色、常规与减弱动效，并在 375 和 1440px 对基础版和规范版运行 axe-core。若存在本地上游对照页，还会检查原组件操作。运行结果见 `.local/report.json`。

静态颜色计算只覆盖列出的令牌组合。浏览器检查只覆盖示例，人工判断项见报告的 incomplete。完整评审仍需按照[验收清单](core/acceptance.md)区分「已验证通过、静态检查通过、未通过、不适用、尚未验证」。

English: A Chinese-first UI specification for coding agents, with auditable interaction rules, optional DawnUI references and runnable examples.
