## 5. 交互与可访问性

- 对比度：正文与背景 ≥ 4.5:1；≥ 18.66px 粗体或 ≥ 24px 常规可放宽到 3:1；禁用态可低于此值但必须另有文字说明。（A-01）
- 焦点可见：所有可聚焦元素必须有 `:focus-visible` 样式（2px 环 + 2px 偏移），禁止 `outline: none` 而无替代。（A-02）

```css
/* A-02：仅键盘聚焦时显示焦点环，鼠标点击不显示 */
:focus-visible {
  outline: 2px solid var(--brand-text);
  outline-offset: 2px;
  border-radius: inherit;
}
:focus:not(:focus-visible) { outline: none; }
```

- 键盘完整：Tab 顺序与视觉顺序一致；弹窗内焦点陷阱；Esc 关闭；自定义组件支持 Enter/Space；长页面提供「跳到主内容」链接。（A-03）
- 语义结构：用 `header/nav/main/section/footer`，标题层级 h1→h4 不跳级；按钮用 `<button>`，链接用 `<a>`，禁止 div 加 onclick 冒充。（A-04）
- 表单可访问：每个输入有 `<label for>`；错误用 `aria-describedby` 关联；必填用 `aria-required`。（A-05）
- 不只靠颜色传达：错误、选中、状态变化必须叠加图标、文案或形状。（A-06）
- 图片与图标：内容图必须有 `alt`；纯装饰图 `alt=""`；图标按钮必须有 `aria-label`。（A-07）
- 缩放与重排：200% 缩放与 320px 宽下不出现内容截断、横向滚动（表格除外）。（A-08）
- 自动播放的循环动画提供暂停；见 MO-28。（A-09）
- 语言与数字：`<html lang="zh-CN">`；日期用「2026-11-13」或「2026年11月13日」，不混用。（A-10）
