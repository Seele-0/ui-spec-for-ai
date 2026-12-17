# DawnUI 接入

规范正文 §4.7 把操作、上游文件、条款和验收动作放在同一行。日常使用只需要上传规范。想操作 [DawnUI](https://github.com/csuyincs-creator/dawnui) 原组件时，先确认用途符合[上游许可](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/LICENSE.md)。

## 生成离线对照页

在项目根目录运行以下命令（Node.js 20+，无需 npm 依赖）。第一条把 DawnUI 放在项目旁边；已有对应版本的源码时直接执行最后一条并传入本地路径。

```sh
git clone --filter=blob:none --no-checkout https://github.com/csuyincs-creator/dawnui.git ../dawnui
git -C ../dawnui checkout --detach adbee9041d7f74d7f44da250656eef1cdcaa86be
npm run dawnui -- ../dawnui
```

双击打开项目根目录下的 `.local/dawnui.html`。上游示例运行在独立的 sandbox iframe 中；本地适配去除了站点预览器与空闲自动操作，语言设为中文，跟随系统减弱动态效果。右侧规范版使用单独的状态与数据，不会发送订单或保存真实设置。切换场景会重新创建上游示例。

| 来源 | 原组件 | 业务适配取舍 |
|---|---|---|
| 07·29 | Optimistic Switch | 以发货提醒为例，显式模拟失败和重试。若接真实接口，保留服务端确认值，用请求序号防止旧响应覆盖新选择。 |
| 07·12 | Sort Header | 演示只保留单列金额排序，移动已有行节点；键盘焦点保留在表头按钮，读屏可获取方向。 |
| 07·25 | Detent Stepper | 把份数改为限购 1–12 件。保留长按加速，但每步仍增减一件，减弱动态效果下不滚动数字。 |

## 维护来源

[components.json](components.json) 维护选型与验收；[lock.json](lock.json) 记录提交与文件 SHA-256（换行规范化为 LF）。导入器只读指定的本地文件。若校验失败，核对版本和文件改动，确认共享脚本、注册名称和空闲演示的接口，再更新锁定值并重新构建、导入、测试。新条目也要补上规范版场景、操作测试和对应的顺序。

本地生成的 HTML 内含上游代码、Required Notice 和许可全文，默认不纳入 Git。DawnUI 采用 PolyForm Noncommercial License 1.0.0；商业复用需事先取得作者许可。遵守上游分发条款，保留署名与许可。
