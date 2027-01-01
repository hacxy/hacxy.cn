---
description: 系列布局下的文章详情页正文图片尺寸约束与代码块增强的端到端测试样例。
date: 2024-01-02
tags:
  - 测试
---

# 系列布局文章详情页增强测试样例

本页用于端到端测试系列布局下的文章详情页，包含大图、竖长图、小图、被链接包裹的图片与代码块；正式构建不会收录本页。

## 图片

![宽幅大图](/images/fixtures/wide.png)

![竖长图片](/images/fixtures/tall.png)

![小尺寸图片](/images/fixtures/small.png)

[![被链接包裹的图片](/images/fixtures/linked.png)](https://example.com/)

## 代码

行内代码如 `const answer = 42` 不需要复制按钮。

```js
const answer = 42
console.log(answer)
```

```text
纯文本代码块
第二行
```
