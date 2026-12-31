---
description: 深入理解 CSS transform：坐标系、变换函数、矩阵与内联元素的坑。
date: 2021-08-09
tags:
  - css
  - transform
---

# CSS Transform 的世界

和 CSS 里的许多东西一样，`transform` 属性出人意料地了不起。

乍一看，它可能显得相当小众。毕竟，我们多久才需要旋转或倾斜某个东西一次呢？然而，我对 `transform` 了解得越多，就越发现自己在利用它。在我博客的代码库里，我用过 `transform` 属性_超过 800 次_！

在这篇博文里，我们将深入探讨 `transform` 属性。我会展示一些你能用它做出的酷炫而出人意料的事情！

## 变换函数

`transform` 属性可以做出_一大堆_不同的事情，靠的就是像 `translate` 和 `skew` 这样的变换函数。

我们逐个来看。

### 平移

平移让我们可以四处移动一个元素：

`transform: translate(0px, 0px);`

x: 0px

y: 0px

我们可以用 `translate` 让元素沿任一轴移动：`x` 左右移动，`y` 上下移动。正值向右下移动。负值向左上移动。

关键在于，_元素在文档流中的位置不会改变_。对于我们所有的布局算法——从 Flow 到 Flexbox 再到 Grid——这个属性都没有任何影响。

举个例子：在这个可视化里，我们有 3 个用 Flexbox 对齐的子元素。当我们给中间那个子元素应用一个变换时，Flexbox 算法根本没有察觉，其他子元素保持在原处：

`transform: translate(0px, 0px);`

x: 0px

y: 0px

这与定位布局中 `top` / `left` / `right` / `bottom` 对相对定位元素的作用类似。

当我们想沿单一轴移动元素时，可以用 `translateX` 和 `translateY`：

```
.box {
  transform: translateY(20px);

  /* It's equivalent to: */
  transform: translate(0px, 20px);
}
```

不过有一件事让 `translate` 强得离谱。那是 CSS 语言里_完全独一无二_的东西。

当我们在 `translate` 里使用百分比值时，那个百分比指的是_元素自身的大小_，而不是父容器内的可用空间。

比如：

`transform: translate(0%, 0%);`

x: 0%

y: 0%

设置 `transform: translateY(-100%)` 会把盒子向上移动它自身的高度，无论那个高度是多少，都精确到像素。

当我们想让一个元素刚好坐在另一个元素的_紧外侧_时，这极其方便：

代码演练场

代码编辑器：

结果

这个技巧的一个常见用途是：在对话框紧外侧加一个"关闭"按钮：

代码演练场

代码编辑器：

结果

借助 `calc` 的魔力，我们甚至能混用相对单位和绝对单位：

`transform: translateX(calc(0% + 0px));`

百分比：0%

像素：0px

这让我们可以加一个"缓冲区"，从而能把某个东西平移它自身的大小_再加上_几个像素。

### 缩放

好，我们来看另一个变换函数！

`scale` 让我们放大或缩小一个元素：

`transform: scale(1);`

比例：1

`scale` 使用无单位的值，表示一个_倍数_，类似于 `line-height`。`scale(2)` 表示元素应该是它正常大小的 2 倍。

我们也可以传入多个值，分别缩放 `x` 和 `y` 轴：

`transform: scale(1, 1);`

x: 1

y: 1

乍看之下，这似乎等同于设置 `width` 和 `height`，但有一个很大的区别。

看看当我们的元素里有一些文字时会发生什么：

Hello World

`transform: scale(1);`

比例：1

文字会随元素一起放大缩小。我们不只是在变换盒子的尺寸和形状，我们在变换_整个元素_以及它的所有后代。

`scale` 会把元素的内容拉伸/压扁，这看起来可能让人扫兴，但其实我们可以把这种效果变成优势。比如看看这段老式电视机的开机动画：

![Image 1: 老式的黑白影像，展示人们在一座城市中行走](https://www.joshwcomeau.com/images/transforms/old-time.gif)

`transform: scale(1, 1);filter: brightness(100%);`

电源状态：

开 关

在这段动画里，压扁的效果实际上让效果更好了！

而如果我们_真的_不希望文字被压扁，可以对子元素应用一个_逆向变换_。

这是一项高级技巧，远远超出这篇博文的范围，但你要知道：用 `scale` 放大元素尺寸而_不_扭曲它的子元素是可行的。像 [Framer Motion](https://www.framer.com/motion/) 这样的库就利用了这一点，构建出高性能且不会拉伸或压扁内容的动画。

### 旋转

你猜对了：`rotate` 会旋转我们的元素：

`transform: rotate(0deg);`

旋转：0deg

我们通常用 `deg` 单位来表示旋转，它是 degrees（度）的缩写。不过还有另一个好用的单位，可能更容易理解：

`transform: rotate(0turn);`

旋转：0turn

`turn` 单位表示元素应该转多少圈。1 turn 等于 360 度。

它很冷门，但支持度很好；`turn` 单位甚至能追溯到 IE 9！

### 倾斜

最后，`skew` 是一个很少用但相当巧妙的变换：

Hello World

`transform: skew(0deg);`

倾斜：0deg

和 `translate` 一样，我们可以沿任一轴倾斜：

Hello World

`transform: skewX(0deg);`

旋转：0deg

轴：

X Y

`skew` 可以用来制作对角线的装饰元素（像 [Stripe](https://stripe.com/) 那样）。借助 `calc` 和一点三角函数，它还能用在不会扭曲文字的元素上！Nils Binder 的精彩博文“[Create Diagonal Layouts Like It's 2020](https://9elements.com/blog/pure-css-diagonal-layouts/)”深入探讨了这项技巧。

## 变换原点

每个元素都有一个_原点_，也就是变换函数执行的锚点。

看看当我们调整变换原点时，旋转会如何改变：

`transform: rotate(0deg);transform-origin: center;`

旋转：0deg

变换原点：

center（默认）

显示原点：

true false

变换原点充当一个支点的角色！

它也不只对旋转有效；下面是它如何影响缩放：

`transform: scale(1);transform-origin: center;`

缩放：1

变换原点：

center（默认）

显示原点：

true false

这对某些类型的效果很有用（比如让一个元素从另一个元素里"长出来"）。

## 组合多个操作

我们可以用空格分隔多个变换函数，把它们串起来：

`transform: translateX(0px) rotate(0deg);`

x: 0px

旋转：0deg

**顺序很重要：**变换函数会依次应用。看看我们_颠倒_顺序会发生什么：

`transform: rotate(0deg) translateX(0px);`

旋转：0deg

x: 0px

变换函数是从右往左应用的，就像函数式编程里的组合。

在第一个演示里，我们先在元素自然的位置上旋转它，然后沿 X 轴平移它。

但在第二个演示里，我们先平移元素。当我们应用旋转时，它是_围绕自己的原点_旋转的，而原点并没有改变。

这是同一个演示，但把原点显示出来：

`transform: rotate(0deg) translateX(0px);transform-origin: center;`

旋转：0deg

x: 0px

变换原点：

center（默认）

我们可以利用这一点：

代码演练场

代码编辑器：

结果

在这个例子里，我们先让月亮位于行星的正中心。我们的动画会把它往右平移 80px，然后让它转圈。因为月亮的原点仍然在行星的中心，所以它就会以一定距离环绕运行。

试着改一下 from/to 块里的 `80px`，看看它如何影响动画！

## 内联元素

关于变换的一个常见陷阱是：它们在 Flow 布局里对内联元素不起作用。

代码演练场

代码编辑器：

结果

内联元素不喜欢被推来搡去。它们的目标是以尽可能小的扰动围绕着内容换行。变换不是它们的菜。

最简单的修法是把它改成 `display: inline-block`，或者换一种布局模式（比如 Flexbox 或 Grid）。

## 第三维

除了本教程里讲过的 2D 变换，CSS 还能在第三个维度上变换元素！

3D 变换有它们自己的一套怪癖和特性。为了给它们应有的篇幅，我会另外写一篇专门讲 3D 变换的文章。敬请期待！

## 深入一步

我得坦白一件事：这篇教程最初并不是作为博文写的。它是从我最近的 CSS 课程搬过来的：

[![Image 2: 课程平台里这一课的截图，显示了一份相关课程列表。](https://www.joshwcomeau.com/_next/image/?url=%2Fimages%2Ftransforms%2Fcourse.png&w=1200&q=75)](https://css-for-js.dev/)

[CSS for JavaScript Developers](https://css-for-js.dev/) 是一门多形式的综合课程，目标是改变你与 CSS 的关系。

这门课是专门为使用 React、Angular 或 Vue 之类 JS 框架的人创建的。我们讲 CSS 的基础，但放在现代 JS 生态的语境里。

它比我的博文_深得多_。除了几十个练习和项目，还有超过 150 个视频。

我已经全职投入做它一年多了。在早期的一轮众筹里，有近 5000 人购买了它，他们的反馈让这门课_好太多了_。

在这里了解更多：[css-for-js.dev](https://css-for-js.dev/)。

### 最后更新于

2025 年 1 月 6 日

---

> 原文：[The World of CSS Transforms](https://www.joshwcomeau.com/css/transforms/)
