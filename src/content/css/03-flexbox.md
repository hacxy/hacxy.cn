---
description: 交互式学透 Flexbox 布局算法：主副轴、弹性缩放、最小尺寸陷阱与换行。
date: 2022-11-22
tags:
  - css
  - flexbox
  - layout
---

# CSS Flexbox 交互式指南

Flexbox 是一种异常强大的布局模式。当我们 _真正_ 理解它的工作原理时，就能构建出动态布局：它们会自动响应，按需重新排布自己。

举个例子，看看这个：

容器宽度：600

拖动我！

这个 demo 在很大程度上受到了 Adam Argyle 那个精彩的 [“4 layouts for the price of 1”](https://codepen.io/argyleink/pen/LYEegOO) codepen 的启发。_它没有使用任何媒体查询/容器查询。_ 它不去设定任意的断点，而是运用 _流动性原则_，创造出一个能无缝流动的布局。

相关的 CSS 如下：

```
form {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
}
.name {
  flex-grow: 1;
  flex-basis: 160px;
}
.email {
  flex-grow: 3;
  flex-basis: 200px;
}
button {
  flex-grow: 1;
  flex-basis: 80px;
}
```

我还记得自己撞见这类 demo 时那种完全懵掉的感觉。我明明懂 Flexbox 的基础，可这看起来简直是彻头彻尾的巫术！

**在这篇文章里，我想帮你打磨对 Flexbox 的心智模型。** 我们会逐一学习这些属性，从而建立起对 Flexbox 算法运作方式的直觉。无论你是 CSS 新手，还是已经用了好多年 Flexbox，我敢说你都能学到不少东西！

我们开始吧！

## Flexbox 简介

CSS 由许多不同的布局算法组成，官方称之为“布局模式”（layout modes）。每种布局模式都是 CSS 内部的一门小语言。默认的布局模式是 _流式布局（Flow layout）_，但我们可以通过修改父容器上的 `display` 属性来选用 Flexbox：

Hello

to

the

world

主轴

主轴

display:

当我们把 `display` 设为 `flex`，就创建了一个“弹性格式化上下文”（flex formatting context）。这意味着，默认情况下所有子元素都会按照 Flexbox 布局算法来定位。

![Image 1: Clippy，Microsoft Word 里那个乐于助人的回形针助手](https://www.joshwcomeau.com/images/interactive-guide-to-flexbox/clippy.png)**每种布局算法都是为了解决某个特定问题而设计的。** 默认的“流式”布局是用来创建数字文档的；它本质上就是 _Microsoft Word_ 的布局算法。标题和段落作为块垂直堆叠，而文本、链接和图片之类的东西则安安静静地待在这些块内部。

**那么，Flexbox 解决的是什么问题？** Flexbox 专注于把一组项目排成一行或一列，并且让我们对这些项目的分布和对齐拥有 _多得离谱_ 的掌控力。顾名思义，Flexbox 的核心就是 _弹性_。我们可以控制项目是增长还是收缩、额外空间如何分配，等等。

## Flex 方向

如前所述，Flexbox 的核心就是控制元素在一行或一列中的分布。默认情况下，项目会并排堆成一行，但我们可以用 `flex-direction` 属性把它翻成一列：

显示主轴

Hello

to

the

world

主轴

主轴

flex-direction:

使用 `flex-direction: row` 时，_主轴_ 水平延伸，从左到右。当我们切换成 `flex-direction: column`，主轴就垂直延伸，从上到下。

**在 Flexbox 里，一切都以主轴为基础。** 算法并不关心垂直还是水平，甚至不关心是行还是列。所有规则都围绕这条主轴，以及与它垂直的 _交叉轴_ 来组织。

**这相当酷。** 当我们学会了 Flexbox 的规则，就能在水平布局和垂直布局之间无缝切换。所有规则都会自动适配。这个特性是 Flexbox 布局模式独有的。

默认情况下，子元素会按照下面这两条规则来定位：

1.  **主轴：** 子元素会挤在容器的 _起始端_。

2.  **交叉轴：** 子元素会被拉伸，填满整个容器。

这里是这两条规则的快速可视化：

![Image 2](https://www.joshwcomeau.com/images/interactive-guide-to-flexbox/flex-row.svg)![Image 3](https://www.joshwcomeau.com/images/interactive-guide-to-flexbox/flex-column.svg)

在 Flexbox 中，主轴是水平还是垂直由我们决定。这是一切 Flexbox 计算的锚点。

## 对齐

我们可以用 `justify-content` 属性来改变子元素沿主轴方向的分布方式：

显示主轴

Hello

to

the

World

主轴

主轴

flex-direction:

row

justify-content:

flex-start

谈到主轴，我们通常不会以“对齐单个子元素”的方式去思考。它讲的是 _整组的分布_。

我们可以把所有项目聚到某个特定位置（用 `flex-start`、`center` 和 `flex-end`），也可以把它们彼此拉开（用 `space-between`、`space-around` 和 `space-evenly`）。

**而交叉轴的情况就有点不一样了。** 我们用 `align-items` 属性：

显示主轴

Hello

to

the

World

主轴

主轴

flex-direction:

row

justify-content:

flex-start

align-items:New

stretch

有意思的是…… 用 `align-items` 时，我们有 _一部分_ 和 `justify-content` 相同的选项，但两者并不完全重合。

justify-content

align-items

flex-start center flex-end

为什么它们不共享同一套选项？我们马上就来解开这个谜团，不过首先，我还想介绍另一个对齐属性：**`align-self`**。

与 `justify-content` 和 `align-items` 不同，`align-self` 是作用在 _子元素_ 上的，而不是容器上。它让我们可以改变某个特定子元素在交叉轴上的对齐方式：

显示主轴

Hello

to

the

world

主轴

主轴

flex-direction:

row

align-self:

stretch

`align-self` 拥有和 `align-items` 完全相同的取值。实际上，**它们改变的是同一件事。**`align-items` 是 _语法糖_，一个便捷的简写，可以一次性为所有子元素设置对齐。

不存在 `justify-self`，至少 Flexbox 里没有。这个属性是在 Grid 布局模式中实现的。要理解为什么没有，我们需要更深入地挖掘 Flexbox 算法。

### content 与 items

那么，根据我们目前学到的内容，Flexbox 看起来可能相当随意。为什么是 `justify-content` 配 `align-items`，而不是 `justify-items` 或 `align-content`？

而且，为什么有 `align-self`，却没有 `justify-self` 呢？

**这些问题指向 Flexbox 中最重要、也最容易被误解的一点。** 为了帮你理解，我想打个比方。

在 Flexbox 里，项目沿主轴分布。默认情况下，它们整整齐齐地并排摆放。我可以画一条水平直线，把 _所有_ 子元素串起来，就像串在棍子上的肉。也就是烤串、souvlaki、shish-kabob：

![Image 4: 烤串插图：3 块肉水平串在一根木棍上。木棍上标注着“主轴”](https://www.joshwcomeau.com/_next/image/?url=%2Fimages%2Finteractive-guide-to-flexbox%2Fsouvlaki-labeled.png&w=1920&q=75)

不过交叉轴就不一样了。一条垂直直线永远只会与 _一个_ 子元素相交。

它不太像烤串，更像一组一口大小的热狗 / 维也纳香肠：

![Image 5: 3 根独立的鸡尾酒香肠，每根都被自己的牙签垂直串着。牙签上标注着“交叉轴”](https://www.joshwcomeau.com/_next/image/?url=%2Fimages%2Finteractive-guide-to-flexbox%2Fbunched-wieners-fixed-outline.png&w=1080&q=75)

这里有一个显著的差别。对于鸡尾酒香肠来说，每个项目都能沿着自己的签子移动，而 _不会干扰_ 其他任何项目：

![Image 6](https://www.joshwcomeau.com/images/interactive-guide-to-flexbox/purple-toothpick-outline.png)![Image 7](https://www.joshwcomeau.com/images/interactive-guide-to-flexbox/purple-wiener-bottom.png)![Image 8](https://www.joshwcomeau.com/images/interactive-guide-to-flexbox/purple-toothpick.png)

![Image 9](https://www.joshwcomeau.com/images/interactive-guide-to-flexbox/arrow.png)拖动我！

相比之下，当主轴把每个兄弟元素都串在一起时，单个项目 _无法_ 沿着自己的签子移动而不撞到兄弟！**试着把中间那块左右拖动：**

**这就是主轴与交叉轴之间的根本区别。** 当我们谈论 _交叉轴_ 上的对齐时，每个项目想干什么都行。但在 _主轴_ 上，我们只能考虑如何分配 _这一组_。

**这就是为什么没有**`justify-self`**。** 让中间那块设置 `justify-self: flex-start` 会意味着什么？那儿已经有另一块了！

带着所有这些背景，我们来给前面聊的 4 个术语下一个恰当的定义：

- `justify` —— 把某个东西沿着 _主轴_ 定位。

- `align` —— 把某个东西沿着 _交叉轴_ 定位。

- `content` —— 一组可以被分配的“东西”。

- `items` —— 可以单独定位的单个项目。

**于是：** 我们用 `justify-content` 控制整组沿主轴的分布，用 `align-items` 沿交叉轴单独定位每个项目。这就是我们用 Flexbox 管理布局时最主要的两个属性。

没有 `justify-items` 的原因和没有 `justify-self` 一样：说到主轴时，_我们必须把项目当作一个整体来看_，当作可以被分配的 content。

那 `align-content` 呢？其实 Flexbox 里 _确实_ 有它！我们稍后会讲到，就在讨论 `flex-wrap` 属性的时候。

## 假想尺寸

我们来聊一个让我对 Flexbox 恍然大悟的领悟。

假设我有下面这段 CSS：

```
.item {
  width: 2000px;
}
```

一个明理的人看了可能会说：“好吧，那我们会得到一个 2000 像素宽的项目。”_但它总是成立吗？_

我们来测测看：

代码演练场

代码编辑器：

结果

这挺有意思的，对吧？

**两个项目应用了完全相同的 CSS。** 它们都是 `width: 2000px`。然而第一个项目比第二个宽得多！

差别在于 _布局模式_。第一个项目是用流式布局渲染的，而在流式布局里，`width` 是 _硬性约束_。当我们设置 `width: 2000px`，就会得到一个 2000 像素宽的元素，哪怕它得像那个以穿墙闻名的可怕北美卡通角色一样，从视口边缘硬挤出去。

然而在 Flexbox 行里，`width` 属性的实现方式不同。它更像是建议，而不是硬性约束。

规范给这件事起了个名字：_假想尺寸_（hypothetical size）。它是在一个完美的乌托邦世界里、没有任何东西挡道时，元素 _本该_ 具有的尺寸。

可惜现实很少这么简单。在这个例子里，限制因素在于父容器 _没有空间_ 容纳一个 2000px 宽的子元素。于是子元素的尺寸被缩小，好让它塞得进去。

这是 Flexbox 哲学的核心部分。万物皆流动、皆弹性，都能根据现实世界的约束来调整。

## 增长与收缩

我们已经看到，Flexbox 算法借助 _假想尺寸_ 内置了一定的弹性。但要想 _真正_ 看清 Flexbox 能有多流动，我们得聊 3 个属性：`flex-grow`、`flex-shrink` 和 `flex-basis`。

我们逐个来看。

### flex-basis

我承认：很长一段时间里，我都没太搞明白 `flex-basis` 到底是怎么回事。😅

**简单来说：** 在 Flexbox 行里，`flex-basis` 干的活和 `width` 一样。在 Flexbox 列里，`flex-basis` 干的活和 `height` 一样。

如我们所学，Flexbox 里的一切都 _锚定在主轴/交叉轴_ 上。举个例子，`justify-content` 会沿主轴分配子元素，而无论主轴是水平还是垂直，它的工作方式都完全一样。

但 `width` 和 `height` 不遵循这条规则！`width` 永远影响水平方向的尺寸。当我们把 `flex-direction` 从 `row` 翻成 `column` 时，它不会突然变成 `height`。

**于是，Flexbox 的作者们创造了一个通用的“尺寸”属性：`flex-basis`。** 它就像 `width` 或 `height`，但和别的一切一样，锚定在 _主轴_ 上。它让我们可以沿主轴方向设定元素的 _假想尺寸_，无论主轴是水平还是垂直。

在这里试试看。每个子元素都被设成了 `flex-basis: 50px`，但你可以调一调第一个子元素：

显示主轴

主轴

主轴

flex-direction:

row column

flex-basis: 50

就像我们在 `width` 上看到的，`flex-basis` 更像是建议，而不是硬性约束。到了某个点，空间实在不够让所有元素都坐在各自被指定的尺寸上，于是它们必须妥协，以避免溢出。

### flex-grow

默认情况下，Flexbox 上下文中的元素会沿主轴收缩到它们“舒适”的最小尺寸。这常常会留下多余的空间。

我们可以用 `flex-grow` 属性来指定这份空间该如何被消耗：

多余空间

主轴

主轴

flex-direction:

row column

flex-grow:

0 (default) 1

`flex-grow` 的默认值是 0，也就是说增长需要主动选择。如果我们想让某个子元素吞掉容器里所有的额外空间，就必须明确告诉它。

**如果有 _多个_ 子元素都设置了 `flex-grow` 呢？** 这种情况下，额外空间会按各自的 `flex-grow` 值成比例地在子元素之间分配。

我觉得用画面来解释更容易。试着给每个子元素加一减一：

flex-grow:

1

2

flex-grow:

1

2

主轴

主轴

第一个子元素想要 1 单位的额外空间，第二个也想要 1 单位。这意味着总单位数是 **2**（1 + 1）。每个子元素按比例分得那份额外空间。

### flex-shrink

目前我们看到的大多数例子里，都有额外空间可用。但如果我们的子元素 _太大_，装不进容器呢？

**我们来测测看。** 试着把容器缩小，看看会发生什么：

flex-basis 300 px 实际尺寸：300px 缩减：0%

flex-basis 150 px 实际尺寸：150px 缩减：0%

主轴

主轴

容器宽度：600

有意思吧？两个项目都会收缩，**但它们是按比例收缩的。** 第一个子元素的宽度始终是第二个的 2 倍。你可能会看到一些舍入问题，让它看起来差了一两个像素。这大概是我这个过度设计的 demo 的毛病！

友情提醒：`flex-basis` 和 `width` 的用途相同。我们用 `flex-basis` 是因为它是惯例，但如果改用 `width`，我们会得到 **完全一样的结果**！

`flex-basis` 和 `width` 设定的是元素的 _假想尺寸_。Flexbox 算法可能会把元素缩到比这个理想尺寸更小，但默认情况下，它们总会一起缩放，保持两个元素之间的比例。

那么，如果我们 _不_ 希望元素按比例缩小呢？**这就是 `flex-shrink` 属性登场的地方。**

花几分钟玩玩这个 demo。**看看你能不能搞明白这里发生了什么。** 我们下面再探讨。

flex-basis 250 px flex-shrink 1 实际尺寸：250px 缩减：0%

flex-basis 250 px flex-shrink 1 实际尺寸：250px 缩减：0%

主轴

主轴

flex-shrink: 1

容器宽度：600

好，现在的情况是：我们有两个子元素，各自的假想尺寸是 250px。容器至少要有 500px 宽，才能在假想尺寸下容纳这两个子元素。

假设我们把容器缩到 **400px**。可是我们没法把 500px 的内容硬塞进一个 400px 的袋子里！_我们缺了 100px。_ 为了放得下，我们的元素总共得让出 100px。

**`flex-shrink` 属性让我们决定这笔账怎么还。**

和 `flex-grow` 一样，它是一个比例。默认情况下两个子元素的 `flex-shrink` 都是 `1`，于是各自承担一半的亏空。它们各让出 50px，实际尺寸从 250px 缩到 200px。

现在，假设我们把第一个子元素调到 `flex-shrink: 3`：

![Image 10: 截图展示了上面的 demo，容器锁定在 400px 宽，第一个子元素的 flex-shrink 为 3](https://www.joshwcomeau.com/_next/image/?url=%2Fimages%2Finteractive-guide-to-flexbox%2Fflex-shrink-locked.png&w=1080&q=75)

我们的总亏空是 _100px_。通常每个子元素各付一半，但因为我们对 `flex-shrink` 动了手脚，第一个元素最终付了 ¾（75px），第二个元素付了 ¼（25px）。

注意，绝对值无关紧要，**关键在于比例。** 如果两个子元素都是 `flex-shrink: 1`，各自就付总亏空的 ½。如果两个都调到 `flex-shrink: 1000`，各自就付总亏空的 1000/2000。不管怎样，算下来都是同一个结果。

前一阵我对 `flex-shrink` 有了个顿悟：我们可以把它看成 `flex-grow` 的“反面”。它们是一枚硬币的两面：

- `flex-grow` 控制当项目比容器小时，_额外空间如何分配_。

- `flex-shrink` 控制当项目比容器大时，_空间如何被收回_。

这意味着 **这两个属性同时只能有 _一个_ 生效。** 如果有额外空间，`flex-shrink` 就没有作用，因为项目不需要收缩。而如果子元素对容器来说太大，`flex-grow` 也没有作用，因为没有额外空间可瓜分。

我喜欢把它想成两个分开的领域。你要么在地球上，要么在《怪奇物语》里那个邪恶的平行世界。每个世界都有自己的规则。

### 阻止收缩

有时候，我们 _不_ 希望某些 Flexbox 子元素收缩。

我用 SVG 图标和形状时经常碰到这种情况。来看一个简化的例子：

主轴

主轴

容器宽度：600

当容器变窄时，我们的两个圆被压成了难看的椭圆。**如果我们想让它们保持正圆呢？**

我们可以通过设置 `flex-shrink: 0` 来做到：

主轴

主轴

flex-shrink:

0 1 (default)

容器宽度：600

当我们把 `flex-shrink` 设为 0，**我们基本上就等于完全“退出”了收缩过程。** Flexbox 算法会把 `flex-basis`（或 `width`）当作硬性的最小限制。

如果你好奇，这是这个 demo 的完整代码：

Flex Shrink 小球 demo

代码编辑器：

结果

## 最小尺寸的坑

这里还有 _一件事_ 要讲，而且它极其重要。它可能是整篇文章里最有用的东西！

假设我们正在为一家电商网站做一个流式的搜索表单：

容器宽度：500

当容器缩小到某个点以下时，**内容就溢出了！**

_但为什么呢？_`flex-shrink` 的默认值是 `1`，我们也没有把它去掉，所以搜索输入框 _应该_ 能按需要随意收缩！它为什么拒绝收缩？

**症结在这里：** 除了 _假想_ 尺寸，Flexbox 算法还在意另一个重要的尺寸：_最小尺寸_。

Flexbox 算法拒绝把子元素缩到它的最小尺寸以下。_无论我们把 `flex-shrink` 调得多高_，内容都会溢出，而不是继续缩小！

文本输入框的默认最小尺寸是 170px-200px（各浏览器不一样）。这就是我们上面撞到的限制。

在其他情况下，限制因素可能是元素的内容。比如，试着调整这个容器的大小：

这个项目里最长的单词是“sesquipedalian”。

这个项目没有长单词。

主轴

主轴

容器宽度：600

对于包含文本的元素，最小宽度就是 _最长的那段不可断开的字符序列_ 的长度。

**好消息是：** 我们可以用 `min-width` 属性重新定义最小尺寸。

min-width:

auto (default) 0px

容器宽度：500

直接在 Flexbox 子元素上设置 `min-width: 0px`，就等于告诉 Flexbox 算法覆盖掉那个“内置”的最小宽度。因为我们把它设成了 0px，元素就能按需要随意收缩。

同样的技巧在 Flexbox 列里可以用 `min-height` 属性实现（虽然这个问题似乎没那么常出现）。

## 间距

近几年 Flexbox 在开发体验上最大的改进之一，就是 `gap` 属性：

主轴

主轴

flex-direction:

row column

gap: 4px

`gap` 让我们能在每个 Flexbox 子元素 _之间_ 创造空间。这对导航栏之类的场景非常好用：

主轴

主轴

justify-content:

flex-start center flex-end

gap: 16px

`gap` 是 Flexbox 语言里相对较新的成员，但自 2021 年初起，它已经被[所有现代浏览器实现](https://caniuse.com/?search=gap)。

### 自动外边距

还有一个与间距相关的技巧我想分享。它从 Flexbox 早期就存在了，但相对冷门，而我第一次发现它时简直 _惊为天人_。

`margin` 属性用于在某个特定元素周围添加空间。在某些布局模式里（比如流式布局和定位布局），它甚至可以用 `margin: auto` 来居中一个元素。

在 Flexbox 里，自动外边距有趣得多：

主轴

主轴

margin-left:

0 (default) auto

margin-right:

0 (default) auto

前面我们看到过 `flex-grow` 属性如何吞掉所有额外空间，把它加到某个子元素上。

**自动外边距会吞掉额外空间，并把它加到元素的外边距上。** 它让我们能精确控制额外空间分到哪里。

一种常见的页头布局是一侧放 logo，另一侧放导航链接。下面就是用自动外边距实现这个布局的方式：

代码演练场

代码编辑器：

结果

**Corpatech** 这个 logo 是列表里的第一个列表项。给它设上 `margin-right: auto`，我们就把所有额外空间收集起来，强行塞到第 1 个和第 2 个项目之间。

用浏览器开发者工具就能看清这里发生了什么：

![Image 11: 截图展示了上面的演练场，其中用一个橙色矩形表示第一个项目与其他项目之间的外边距](https://www.joshwcomeau.com/_next/image/?url=%2Fimages%2Finteractive-guide-to-flexbox%2Fmargin.png&w=828&q=75)

我们还有很多别的办法可以解决这个问题：可以把导航链接归到它们自己的 Flexbox 容器里，也可以用 `flex-grow` 撑大第一个列表项。但我个人很喜欢自动外边距这个方案。我们是在把额外空间 _当作一种资源_，并精确决定它应该去哪里。

## 换行

呼！到目前为止我们讲了 _非常多_ 内容。还有最后一个大要点想分享。

到目前为止，我们所有的项目都并排坐在单独的一行/一列里。`flex-wrap` 属性让我们能改变这一点。

看看吧：

flex-wrap:

nowrap (default) wrap

容器宽度：600

flex-basis 180 px 实际尺寸 180px

flex-basis 180 px 实际尺寸 180px

flex-basis 180 px 实际尺寸 180px

主轴

主轴

大多数情况下，当我们处理二维布局时会想用 CSS Grid，但 Flexbox + `flex-wrap` 确实也有它的用武之地！这个例子展示的是[“解构松饼”（deconstructed pancake）](https://web.dev/patterns/layout/deconstructed-pancake/)布局：在中等尺寸的屏幕上，3 个项目会堆成一个倒金字塔。

当我们设置 `flex-wrap: wrap`，**项目不会缩小到假想尺寸以下**。至少，在还能换到下一行/列的时候是这样！

**但等等！** 那我们的烤串 / 鸡尾酒香肠比喻怎么办？

有了 `flex-wrap: wrap`，我们不再有一条能把每个项目串起来的主轴线。实际上，**每一行都充当它自己的迷你弹性容器。** 不再是一根大签子，而是每行各有一根签子：

![Image 12: 两串烤串，每串各串着两块鸡肉](https://www.joshwcomeau.com/_next/image/?url=%2Fimages%2Finteractive-guide-to-flexbox%2Fmultiple-souvlaki.png&w=1080&q=75)

目前为止我们学到的所有规则，在这个缩小后的范围内继续适用。例如 `justify-content` 会分配每根签子上的两块肉。

不过嗯…… 既然现在有多行了，`align-items` 会怎么工作？交叉轴现在 _可能_ 会与多个项目相交了！

**先停下来想一想。** 你觉得改变这个属性会发生什么？等你想出答案（或者至少有了点想法），再看看对不对：

主轴

主轴

align-items:

每一行都是它自己的迷你 Flexbox 环境。`align-items` 会在包裹每一行的那只看不见的盒子里，把每个项目上下移动。

但如果我们想 _对齐行本身_ 呢？那就可以用 `align-content` 属性：

主轴

主轴

align-items:

flex-start

align-content:New

flex-start

总结一下这里发生的事：

- `flex-wrap: wrap` 给了我们两行东西。

- 在每一行内部，`align-items` 让我们把每个单独的子元素上下滑动

- 然而拉远来看，这两行处在同一个 Flexbox 上下文里！交叉轴现在会与 _两_ 行相交，而不是一行。所以我们不能单独移动某一行，而必须把它们 _当作一组_ 来分配。

- 用我们前面的定义来说，我们处理的是 _content_ 而不是 _items_。但与此同时我们谈的还是交叉轴！所以我们要找的属性就是 `align-content`。

## 你做到了！

我想先承认一点：**这是一篇密度很高的教程。** 我们 _远远地_ 钻进了兔子洞，除非你已经是 Flexbox 高手，我猜你的脑袋应该有点发晕。😅

和 CSS 里的很多东西一样，Flexbox 在刚开始时可能 _看上去_ 很简单，但一旦超出基础，复杂度就迅速攀升。

结果就是，我们很多人很早就撞上了 CSS 的瓶颈期。我们懂的足够把事情做完，但过程一直在挣扎。这门语言感觉摇摇晃晃、不可预测，像一座随时可能垮掉的古老吊桥。桥一断，我们就朝问题胡乱扔些从 StackOverflow 抄来的片段，指望能有点用。

这一点都不好玩。而且这挺糟心的，毕竟 CSS 在大多数前端开发工作里占了相当大的比重！

问题在于，**CSS 其实是一门非常稳固、非常一致的语言。** 毛病出在我们大多数人的心智模型既不完整也不准确。当我们花时间去建立对这门语言的正确直觉时，一切就开始豁然贯通，CSS 也就变成了一件 _绝对令人愉悦的事物_。✨

我对这个问题的解决方案，是一门叫 [CSS for JavaScript Developers](https://css-for-js.dev/) 的全面课程。

[![Image 13: CSS for JavaScript Developers](https://www.joshwcomeau.com/_next/image/?url=%2Fimages%2Fthe-importance-of-learning-css%2Fcss-for-js-banner.png&w=3840&q=75)](https://css-for-js.dev/)

如果你觉得这篇文章对你有帮助，_你一定会喜欢这门课_。它采用类似的思路，但覆盖的是整门 CSS 语言，还配有练习和项目，确保你真正练出新的技能。

它是为使用 React/Angular/Vue 这类 JS 框架的人专门打造的。课程 80% 的篇幅聚焦 CSS 基础，但我们也会讲如何把这些基础整合进现代 JS 应用、如何组织我们的 CSS，诸如此类。

如果你在 CSS 上觉得吃力，我希望你去看看。在 CSS 上建立信心是 _改变游戏规则的_，尤其当你已经能熟练使用 HTML 和 JS 时。当你集齐这神圣的三位一体，保持心流、真正享受开发 Web 应用就会容易得多。

你可以在这里了解更多：

## 彩蛋：拆解这个 demo

在本教程开头，我们看到了下面这个 _“4 layouts for the price of 1”_（一份代码，四种布局）demo：

容器宽度：600

拖动我！

既然我们已经把 Flexbox 算法学完了，你能想明白它是怎么工作的吗？尽管在这里拿代码做实验：

代码演练场

代码编辑器：

结果

我们来梳理一下它的工作原理：

非常感谢你读到这里！这篇文章花了 _很大_ 的功夫，我很高兴它终于面世了！希望它对你有所帮助。💖

### 最后更新于

2026 年 11 月 20 日

---

> 原文：[An Interactive Guide to Flexbox in CSS](https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/)
