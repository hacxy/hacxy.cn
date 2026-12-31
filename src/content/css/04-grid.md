---
description: 交互式掌握 CSS Grid：轨道、放置规则、自动布局与 fr 单位。
date: 2023-11-21
tags:
  - css
  - grid
  - layout
---

# CSS Grid 交互式指南

CSS Grid 是 CSS 语言中最令人惊叹的部分之一。它给了我们一大堆新工具，可以用来创建精巧而流畅的布局。

它也_复杂得令人意外_。我花了相当长一段时间才真正对 CSS Grid 得心应手！

在本教程中，我将分享自己在学习 CSS Grid 的过程中收获的最大的几个 💡 顿悟时刻。你会了解这种布局模式的基础知识，并看到如何用它做出一些相当酷的东西。✨

**浏览器支持情况？**

CSS Grid 是 CSS 中用来构建布局的最现代的工具，但它并不算“前沿到没边”。所有主流浏览器都已经支持它将近十年了！

根据 caniuse 的数据，CSS Grid 的[用户覆盖率约为 96%](https://caniuse.com/css-grid)。这是_非常出色_的浏览器支持度；换句话说，Flexbox 的支持度也只比它高大约 0.5%！

## 心智模型

CSS 由若干种不同的[布局算法](https://www.joshwcomeau.com/css/understanding-layout-algorithms/)组成，每一种都是为不同类型的用户界面而设计的。默认的布局算法 Flow layout 是为数字文档设计的。Table layout 是为表格数据设计的。Flexbox 则是为了沿单一轴分配项目而设计的。

CSS Grid 是最新、最强的布局算法。它_极其_强大：我们可以用它构建出复杂的布局，并让这些布局根据诸多约束流畅地自适应。

在我看来，CSS Grid 最不寻常的地方在于，网格的_结构_——也就是行和列——是**纯粹用 CSS 定义的：**

网格父容器

网格子元素

&lt;Header&gt;

&lt;Nav&gt;

&lt;Main&gt;

&lt;Footer&gt;

显示透视

在 CSS Grid 中，单个 DOM 节点会被细分成若干行和列。在本教程里，我们用虚线把这些行/列突出显示出来，但实际上它们是不可见的。

_这非常奇怪！_ 在其他每一种布局模式中，想要创建这样的分区，唯一的办法就是添加更多 DOM 节点。比如在 Table layout 中，每一行靠一个 `<tr>` 创建，行内的每个单元格则靠 `<td>` 或 `<th>` 创建：

复制到剪贴板

```
<table>
  <tbody>
    <!-- First row -->
    <tr>
      <!-- Cells in the first row -->
      <td></td>
      <td></td>
      <td></td>
    </tr>

    <!-- Second row -->
    <tr>
      <!-- Cells in the second row -->
      <td></td>
      <td></td>
      <td></td>
    </tr>
  </tbody>
</table>
```

与 Table layout 不同，CSS Grid 让我们完全在 CSS 内部管理布局。我们可以随心所欲地切分容器，划分出各种分区，供网格子元素当作锚点使用。

## 网格流

我们通过 `display` 属性启用 Grid 布局模式：

复制到剪贴板

```
.wrapper {
  display: grid;
}
```

默认情况下，CSS Grid 使用单列，并根据子元素的数量按需创建行。这被称为_隐式网格_，因为我们没有显式地定义任何结构。

它就是这样工作的：

子元素数量：3

显示透视

隐式网格是动态的：行会根据子元素的数量增加或移除。每个子元素都会得到属于自己的一行。

默认情况下，网格父容器的高度由它的子元素决定，会动态地增长和收缩。有趣的是，这甚至不算“CSS Grid”的特性；网格_父容器_仍然在使用 Flow layout，而 Flow layout 中的块级元素会垂直增长以容纳其内容。只有_子元素_才使用 Grid layout 来排列。

但如果我们给网格一个固定的高度呢？这种情况下，整个面积会被划分为等高的行：

子元素数量：3

```
.parent {
  display: grid;
  height: 300px;
}
```

显示透视

## 网格的构建

默认情况下，CSS Grid 会创建单列布局。我们可以用 `grid-template-columns` 属性来指定列：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;style&gt;

.parent {

display: grid;

grid-template-columns: 25% 75%;

}

&lt;/style&gt;

&lt;div class="parent"&gt;

&lt;div class="child"&gt;1&lt;/div&gt;

&lt;div class="child"&gt;2&lt;/div&gt;

&lt;/div&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

**为清晰起见，添加了虚线**

在上面的演练场中，以及整个教程里，我都用虚线来展示列与行之间的分隔。在 CSS grid 中，这些线是不可见的，而且无法让它们可见。

我在这里用了一点 ✨*博客魔法*✨，靠伪元素把它伪造了出来。如果你想看具体做法，可以切到 **CSS** 标签页。

通过向 `grid-template-columns` 传入两个值 `25%` 和 `75%`，我告诉 CSS Grid 算法把这个元素切成两列。

列可以用任何合法的 [CSS &lt;length-percentage&gt;值](https://developer.mozilla.org/en-US/docs/Web/CSS/length-percentage)来定义，包括像素、rem、视口单位等等。此外，我们还获得了一个新单位，即 `fr` 单位：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;style&gt;

.parent {

display: grid;

grid-template-columns: 1 fr 3 fr;

}

&lt;/style&gt;

&lt;div class="parent"&gt;

&lt;div class="child"&gt;1&lt;/div&gt;

&lt;div class="child"&gt;2&lt;/div&gt;

&lt;/div&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

`fr` 代表“fraction（份数）”。在这个例子中，我们说的是：第一列应当占用 1 个单位的空间，而第二列占用 3 个单位的空间。这意味着总共有 4 个单位，它会成为分母。第一列吃掉可用空间的 ¼，第二列占用 ¾。

`fr` 单位把 Flexbox 式的灵活性带给了 CSS Grid。百分比和 `<length>` 值会形成硬性约束，而 `fr` 列则可以按需自由地长大和缩小，以容纳其内容。

**试着缩小这个容器，看看区别：**

单位：

fr %

容器宽度：100%

![图片 1：一只满脸惊讶的可爱小幽灵。3D 插画](https://www.joshwcomeau.com/images/shadow-palette/ghost.png)

![图片 2：一只满脸惊讶的可爱小幽灵。3D 插画](https://www.joshwcomeau.com/images/shadow-palette/ghost.png)

```
.parent {
  display: grid;
  grid-template-columns: 1fr 3fr;
}
```

在这个场景中，我们的第一列里有一只人见人爱的小幽灵，它被明确设定了 55px 的宽度。但如果这一列小到装不下它呢？

- 基于百分比的列是刚性的，因此我们的幽灵图片会_溢出_，漄到列外面。
- 基于 `fr` 的列是灵活的，因此即使会破坏比例，列也不会缩小到低于其最小内容尺寸。

更精确地说：`fr` 单位分配的是_额外_空间。首先，列宽会根据其内容计算出来。如果还有剩余空间，就按 `fr` 的值来分配。这与 `flex-grow` 非常相似，我在[Flexbox 交互式指南](https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/)中讨论过。

总的来说，这种灵活性是件好事。百分比太严格了。

`gap` 就是一个很好的例子。`gap` 是一个神奇的 CSS 属性，它会在我们网格中的所有列与行之间添加固定大小的间距。

看看在百分比和份数之间切换时会发生什么：

单位：

分数 百分比

```
.parent {
  display: grid;
  grid-template-columns: 1fr 3fr;
  gap: 16px;
}
```

注意到使用基于百分比的列时，内容会漄到网格父容器外面吗？这是因为百分比是按照_总_网格面积计算的。两列占满了父容器内容区域的 100%，而且不允许收缩。当我们加上 16px 的 `gap` 时，这些列别无选择，只能漄到容器之外。

相比之下，`fr` 单位是基于_额外_空间计算的。在这个例子中，因为 `gap` 的缘故，额外空间减少了 16px。CSS Grid 算法把剩下的空间分配给两个网格列。

**`gap` 与 `grid-gap`**

CSS Grid 刚推出时，是用 `grid-gap` 属性来在列与行之间添加间距的。但社区很快就意识到，如果 Flexbox 也能有这个特性就_太棒了_。于是，这个属性得到了一个更通用的名字：`gap`。

如今 `grid-gap` 已被标记为废弃，浏览器也把它作为 `gap` 的别名。两个属性的行为完全相同。它们的浏览器支持度也几乎一样*你得回溯到 2017-2018 年才能找到实现了 `grid-gap` 却没实现 `gap` 的浏览器。那可是不到当前用户 0.1% 的量。,[约为 95%](https://caniuse.com/?search=grid-gap)。

### 隐式行与显式行

如果我们往一个两列的网格里添加超过两个子元素，会发生什么？

那就来试试看：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;style&gt;

.parent {

display: grid;

grid-template-columns: 1 fr 3 fr;

}

&lt;/style&gt;

&lt;div class="parent"&gt;

&lt;div class="child"&gt;1&lt;/div&gt;

&lt;div class="child"&gt;2&lt;/div&gt;

&lt;div class="child"&gt;3&lt;/div&gt;

&lt;/div&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

有意思！我们的网格多出了一行。网格算法想确保每个子元素都有自己的网格单元格，它会按需生成新行来实现这一目标。当我们面对数量不定的项目（比如照片网格）并希望网格自动扩展时，这很方便。

不过在另一些情况下，我们想显式地定义行，以创建特定的布局。这可以用 `grid-template-rows` 属性做到：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;style&gt;

.parent {

display: grid;

grid-template-columns: 1 fr 3 fr;

grid-template-rows: 5 rem 1 fr;

}

&lt;/style&gt;

&lt;div class="parent"&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;/div&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

通过同时定义 `grid-template-rows` 和 `grid-template-columns`，我们创建了一个显式网格。这非常适合构建页面布局，比如本教程顶部那个“圣杯”？这是早期 Web 时代人们对最常见布局的称呼：一个页头、一个侧边栏、一块主内容区和一个页脚。布局。

### repeat 辅助函数

假设我们要做一个日历：

1.  1
2.  2
3.  3
4.  4
5.  5
6.  6
7.  7
8.  8
9.  9
10. 10
11. 11
12. 12
13. 13
14. 14
15. 15
16. 16
17. 17
18. 18
19. 19
20. 20
21. 21
22. 22
23. 23
24. 24
25. 25
26. 26
27. 27
28. 28
29. 29
30. 30
31. 31

CSS Grid 是做这类事情的绝妙工具。我们可以把它组织成 7 列的网格，每列占用 1 个单位的空间：

复制到剪贴板

```
.calendar {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 1fr 1fr 1fr;
}
```

这_行得通_，但要数清每一个 `1fr` 有点烦人。想象一下如果有 50 列！

幸运的是，有个更优雅的办法：

复制到剪贴板

```
.calendar {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
}
```

`repeat` 函数会替我们做复制粘贴。我们在这里表达的是：想要 7 列，每列宽度都是 `1fr`。

如果你好奇，下面是展示完整代码的演练场：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;style&gt;

.calendar {

display: grid;

grid-template-columns:

repeat(7, 1 fr);

gap: 4 px;

}

&lt;/style&gt;

&lt;!--

Normally, I'd use something like

React to generate these cells

dynamically, but I'm using plain

HTML here to keep things simple.

--&gt;

&lt;ol class="calendar"&gt;

&lt;li class="day"&gt;1&lt;/li&gt;

&lt;li class="day"&gt;2&lt;/li&gt;

&lt;li class="day"&gt;3&lt;/li&gt;

&lt;li class="day"&gt;4&lt;/li&gt;

&lt;li class="day"&gt;5&lt;/li&gt;

&lt;li class="day"&gt;6&lt;/li&gt;

&lt;li class="day"&gt;7&lt;/li&gt;

&lt;li class="day"&gt;8&lt;/li&gt;

&lt;li class="day"&gt;9&lt;/li&gt;

&lt;li class="day"&gt;10&lt;/li&gt;

&lt;li class="day"&gt;11&lt;/li&gt;

&lt;li class="day"&gt;12&lt;/li&gt;

&lt;li class="day"&gt;13&lt;/li&gt;

&lt;li class="day"&gt;14&lt;/li&gt;

&lt;li class="day"&gt;15&lt;/li&gt;

&lt;li class="day"&gt;16&lt;/li&gt;

&lt;li class="day"&gt;17&lt;/li&gt;

&lt;li class="day"&gt;18&lt;/li&gt;

&lt;li class="day"&gt;19&lt;/li&gt;

&lt;li class="day"&gt;20&lt;/li&gt;

&lt;li class="day"&gt;21&lt;/li&gt;

&lt;li class="day"&gt;22&lt;/li&gt;

&lt;li class="day"&gt;23&lt;/li&gt;

&lt;li class="day"&gt;24&lt;/li&gt;

&lt;li class="day"&gt;25&lt;/li&gt;

&lt;li class="day"&gt;26&lt;/li&gt;

&lt;li class="day"&gt;27&lt;/li&gt;

&lt;li class="day"&gt;28&lt;/li&gt;

&lt;li class="day"&gt;29&lt;/li&gt;

&lt;li class="day"&gt;30&lt;/li&gt;

&lt;li class="day"&gt;31&lt;/li&gt;

&lt;/ol&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

**日历与无障碍**

这个日历只是一个勉强能用的例子，展示如何用 CSS Grid 创建特定布局。它并不打算用于生产环境。

如果你想做一个日期选择器，绝对应该使用像 [React Aria](https://react-spectrum.adobe.com/react-aria/DatePicker.html) 这样专注无障碍的库。

## 分配子元素

默认情况下，CSS Grid 算法会把每个子元素分配到第一个尚未被占用的网格单元格，很像工匠在浴室地面上铺瓷砖。

**但酷的地方在于：**我们可以把项目分配到任意想要的单元格！子元素甚至可以跨越多个行/列。

下面是一个展示其工作原理的交互式演示。_点击/按住并拖动_即可把子元素放入网格*如果你没有使用鼠标或触摸屏这类指针设备，我们也提供了基于键盘的控制方式。更多信息请查看下方的“帮助”屏幕。：

关闭声音 重置

```
.parent {
  display: grid;
  grid-template-columns:
    repeat(4, 1fr);
  grid-template-rows:
    repeat(4, 1fr);
}

.child {


}
```

`grid-row` 和 `grid-column` 属性让我们可以指定网格子元素应占据哪条（些）轨道。如果我们想让子元素只占一行或一列，用它的编号指定即可。`grid-column: 3` 会把子元素放在第三列。

网格子元素也可以跨越多个行/列。这种写法用斜杠来分隔起点和终点：

复制到剪贴板

```
.child {
  grid-column: 1 / 4;
}
```

乍一看，这像是个分数 ¼。但在 CSS 中，斜杠字符并不是用来做除法的，而是用来分隔一组值的。在这里，它让我们能在单个声明中同时设置起始列和结束列。

它本质上就是下面这段的简写：

复制到剪贴板

```
.child {
  grid-column-start: 1;
  grid-column-end: 4;
}
```

**这里有一个暗坑：**我们提供的数字基于列的_网格线_，而不是列的索引。

用一张图来理解这个坑最容易：

```
.child {
  grid-row: 2 / 4;
  grid-column: 1 / 4;
}
```

1

2

3

4

1

2

3

4

5

第 1 列到第 4 列

第 2 行到第 4 行

令人困惑的是，一个 4 列的网格实际上有 _5_ 条列线。当我们把子元素分配到网格中时，就是靠这些线来定位的。如果我们想让子元素跨越前 3 列，它需要从第 1 条线开始、在第 4 条线结束。

**负数线号**

在像英语这种从左往右读的语言中，我们从左到右数这些列。但依靠负数线号，我们也可以朝_相反_的方向、从右往左来数。

```
.child {
  /* Sit in the 2nd column from the right: */
  grid-column: -2;
}
```

真正酷的地方在于，我们可以把正数和负数混着用。看这个：

列数：3

```
.parent {
  display: grid;
  grid-template-columns:
    repeat(3, 1fr);
}

.child {
  grid-column: 1 / -1;
  grid-row: 2;
}
```

注意，尽管我们完全没有改动 `grid-column` 的赋值，子元素却跨越了网格的整个宽度！

我们在这里表达的是：子元素应该从第一条列线一直跨到最后一条列线。不管有多少列，这个巧妙的声明都能按预期生效。

你可以在我的博客文章[《用 CSS Grid 实现全出血布局》](https://www.joshwcomeau.com/css/full-bleed/)中看到一个实用的用例。

### 跨越多行/多列

在上面的例子中，我们用 `grid-column` 和 `grid-row` 为网格子元素选定具体位置。当我们确切知道子元素该放在哪里时这很有用，但在其他情况下，我们会希望事情更动态一些。

例如，也许我们希望网格子元素自然地填满网格，但又想让_某些_网格子元素跨越多个列：

1

2

3

4

1

2

3

4

5

在这个例子中，大多数网格子元素（用灰色方块表示）都待在单个网格单元格里，但我们希望_特色_子元素（用黄色方块表示）宽度加倍，跨越_两_列。

我们_可以_通过给每个子元素指定具体的列/行赋值来解决，但这听起来非常繁琐，尤其是当网格由动态数据生成的时候！相反，我们可以为特色子元素使用特殊的 `span` 关键字：

复制到剪贴板

```
.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(3, 1fr);
}
.featured.child {
  grid-column: span 2;
}
```

下面是一个可实时编辑的演练场，展示了这个功能：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;style&gt;

.grid {

display: grid;

grid-template-columns: repeat(4, 1 fr);

grid-template-rows: repeat(3, 1 fr);

}

.featured.child {

grid-column: span 2;

}

&lt;/style&gt;

&lt;div class="grid"&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;div class="featured child"&gt;&lt;/div&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;div class="featured child"&gt;&lt;/div&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;div class="child"&gt;&lt;/div&gt;

&lt;/div&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

**特色子元素放得不是地方？**

在上面的例子中，两个特色子元素恰好_没有_被分配到第四列，也就是最后一列。如果我们在最后一列放一个横跨两列的网格子元素，会怎么样？

那就来试试：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;style&gt;

.featured.child {

grid-column: span 2;

}

&lt;/style&gt;

&lt;div class="grid"&gt;

&lt;div class="child"&gt;1&lt;/div&gt;

&lt;div class="child"&gt;2&lt;/div&gt;

&lt;div class="child"&gt;3&lt;/div&gt;

&lt;!--

A featured child in the 4th col:

--&gt;

&lt;div class="featured child"&gt;4&lt;/div&gt;

&lt;div class="child"&gt;5&lt;/div&gt;

&lt;div class="child"&gt;6&lt;/div&gt;

&lt;/div&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

这个特色子元素塞不进最后一列。结果它被挤到了下一行，而第一行的最后一个单元格则留下了一个空位。

**CSS Grid 对这类情况有个巧妙的技巧。**如果子元素的_顺序_不重要，我们可以让浏览器把子元素塞到任何装得下的位置。看这个：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;style&gt;

.grid {

grid-auto-flow: row dense;

}

.featured.child {

grid-column: span 2;

}

&lt;/style&gt;

&lt;div class="grid"&gt;

&lt;div class="child"&gt;1&lt;/div&gt;

&lt;div class="child"&gt;2&lt;/div&gt;

&lt;div class="child"&gt;3&lt;/div&gt;

&lt;div class="featured child"&gt;4&lt;/div&gt;

&lt;div class="child"&gt;5&lt;/div&gt;

&lt;div class="child"&gt;6&lt;/div&gt;

&lt;/div&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

`grid-auto-flow` 属性有点超出了本教程的范围，但它本质上就是为应对这类情况而设计的：在动态分配不同尺寸的子元素时，避免网格里留下空洞。在这个例子中，它发现第五个网格子元素_确实_能放进第四个网格单元格，于是它被拎了出来，移到了那个特色子元素前面。

### 网格区域

好了，现在来聊聊 CSS Grid 最酷的部分之一。😄

假设我们要构建这样一个布局：

页头

主内容

侧边栏

2fr

5fr

50px

1fr

用目前学到的知识，我们可以把它组织成这样：

复制到剪贴板

```
.grid {
  display: grid;
  grid-template-columns: 2fr 5fr;
  grid-template-rows: 50px 1fr;
}

.sidebar {
  grid-column: 1;
  grid-row: 1 / 3;
}
.header {
  grid-column: 2;
  grid-row: 1;
}
.main {
  grid-column: 2;
  grid-row: 2;
}
```

这样可行，但还有一种更省心的做法：_网格区域。_

它长这样：

网格区域：

sidebar header main

```
.parent {
  display: grid;
  grid-template-columns: 2fr 5fr;
  grid-template-rows: 50px 1fr;
  grid-template-areas:
    'sidebar header'
    'sidebar main';
}

.child {
  grid-area: sidebar;
}
```

页头

主内容

侧边栏

和之前一样，我们用 `grid-template-columns` 和 `grid-template-rows` 定义网格结构。但接着，我们有了这个奇怪的声明：

复制到剪贴板

```
.parent {
  grid-template-areas:
    'sidebar header'
    'sidebar main';
}
```

**它的工作原理是这样的：**我们就像在做 ASCII 艺术一样，把想要创建的网格画出来？用排版字符拼成的艺术，在命令行计算的时代很流行。。每一行代表一行网格，每个词都是我们给网格某块区域起的名字。看出来了吗，它在视觉上有点像是那个网格？

接着，我们不再用 `grid-column` 和 `grid-row` 分配子元素，而是用 `grid-area` 来分配！

当我们想让某个区域跨越多行或多列时，可以在模板里重复这个区域的名称。在这个例子中，“sidebar”区域跨越了两行，所以第一列的两个单元格里我们都写了 `sidebar`。

**我们该用区域，还是行/列？** 在构建这样的显式布局时，我非常喜欢用区域。它让我能给网格分配赋予语义，而不是用难以理解的列/行编号。不过话说回来，当网格的行数和列数固定时，区域用起来最顺手。对于隐式网格，`grid-column` 和 `grid-row` 可能会很有用。

### 照顾键盘用户

关于网格分配有一个大坑：**Tab 顺序仍然基于 _DOM 位置_，而不是网格位置。**

用例子来解释会容易得多。在这个演练场里，我设置了一组按钮，并用 CSS Grid 排列了它们：

代码演练场

使用 Prettier 格式化代码

重置代码

HTML CSS

聚焦编辑器。在按下 Escape 键之前，焦点会被困在编辑器里。代码编辑器：

&lt;div class="wrapper"&gt;

&lt;button class="btn one"&gt;

One

&lt;/button&gt;

&lt;button class="btn four"&gt;

Four

&lt;/button&gt;

&lt;button class="btn six"&gt;

Six

&lt;/button&gt;

&lt;button class="btn two"&gt;

Two

&lt;/button&gt;

&lt;button class="btn five"&gt;

Five

&lt;/button&gt;

&lt;button class="btn three"&gt;

Three

&lt;/button&gt;

&lt;/div&gt;

调整编辑器大小。使用左右方向键。

结果

刷新结果面板

在“RESULT”面板中，这些按钮看起来是按顺序排列的。从左到右、从上到下地读，就是从 One 到 Six。

**如果你用的是带键盘的设备，试着用 Tab 键走一遍这些按钮。**你可以点击左上角的第一个按钮（“One”），然后按 Tab 键逐个移动。

你应该会看到类似这样的情形：

从用户的角度看，焦点轮廓会在页面上毫无规律地乱跳。这是因为按钮获得焦点的顺序取决于它们在 DOM 中出现的顺序。

要解决这个问题，我们应该在 DOM 中重新排列网格子元素，使它们的顺序与视觉顺序一致，这样我就能从左到右、从上到下地用 Tab 键走过去。*这对于阿拉伯语和希伯来语这类从右到左的语言同样有效；在这些语言中，CSS Grid 的列会被镜像，第 1 列位于右侧而不是左侧。因此，同一份 DOM 顺序适用于所有语言。

**`reading-order` CSS 属性**

CSS 工作组已经意识到这是 CSS Grid 的一个问题。不得不让 DOM 顺序与视觉顺序保持一致，多少有点违背了“能把子元素分配到特定网格单元格”这一初衷！

最近引入了两个新属性 `reading-flow` 和 `reading-order` 来解决这个问题。`reading-flow` 让我们可以基于指定的布局来覆盖默认的 Tab 顺序（例如 `reading-flow: grid-order` 或 `reading-flow: flex-flow`），而 `reading-order` 让我们能为每个单独的元素指定 Tab 顺序，就像 HTML 中 `tabIndex` 属性的作用域缩小版。

在我写这段话的 2026 年 5 月，这些属性[仅在 Chrome 和 Edge 中可用](https://caniuse.com/wf-reading-flow)，浏览器支持度约为 67%。希望将来有更多浏览器添加对这一属性的支持！在此之前，我建议调整标记结构，让源码顺序与视觉顺序一致。

## 对齐

在目前看到的所有例子中，我们的列和行都会拉伸以填满整个网格容器。不过，情况不必总是如此！

例如，假设我们定义了两列，每列宽 90px。只要网格父容器大于 180px，末尾就会有一些空白区域：

C1

C2

![图片 3：用来示意剩余空间的箭头](https://www.joshwcomeau.com/images/interactive-guide-to-grid/extra-space.svg)

我们可以用 `justify-content` 属性来控制这些列的分布：

justify-content:

start center end space-between space-around space-evenly

```
.parent {
  display: grid;
  grid-template-columns: 90px 90px;
  justify-content: start;
}
```

C1

C2

显示透视

如果你熟悉 Flexbox 布局算法，这里大概会让你觉得很眼熟。CSS Grid 建立在 Flexbox 首次引入的对齐属性之上，并进一步把它们推得更远。

**最大的区别在于，我们对齐的是_列_，而不是项目本身。**本质上，`justify-content` 让我们能排列网格中的各个分区，随心所欲地把它们分布在整个网格上。

如果我们想对齐列_内部_的项目本身，可以用 `justify-items` 属性：

justify-content:

start（默认）

justify-items:

stretch（默认）

```
.parent {
  display: grid;
  grid-template-columns: 90px 90px;
  justify-content: start;
  justify-items: stretch;
}
```

C1

C2

一

二

三

四

显示透视

当我们把一个 DOM 节点丢进网格父容器时，默认行为是让它拉伸着占满整列，就像 Flow layout 中的 `<div>` 会水平拉伸填满其容器一样。但借助 `justify-items`，我们可以调整这个行为。

这很有用，因为它让我们能挣脱列的死板对称。当我们把 `justify-items` 设为除 `stretch` 之外的值时，子元素会缩小到它的默认宽度，而默认宽度由其内容决定。结果是，同一列中的项目可以有不同宽度。

我们甚至可以用 `justify-self` 属性控制某个_特定_网格子元素的对齐：

justify-content:

start（默认）

justify-self:

stretch（默认）

```
.parent {
  display: grid;
  grid-template-columns: 90px 90px;
  justify-content: start;
}

.one {
  justify-self: stretch;
}
```

C1

C2

一

二

三

四

显示透视

不像 `justify-items` 是设在网格父容器上、控制_所有_网格子元素的对齐，`justify-self` 是设在子元素上的。我们可以把 `justify-items` 看作一种为所有网格子元素设置 `justify-self` 默认值的办法。

### 对齐行

到目前为止，我们一直在讨论如何对齐_水平_方向上的东西。CSS Grid 还提供了一组额外的属性，用来对齐_垂直_方向上的东西：

justify-content:

start

justify-items:

stretch

align-content:New

start

align-items:New

stretch

R1

R2

C1

C2

R1

R2

C1

C2

一

二

三

四

`align-content` 类似于 `justify-content`，但它影响的是行而不是列。同样，`align-items` 类似于 `justify-items`，但它处理的是项目在其网格区域内的_垂直_对齐，而不是水平对齐。

再拆细一点看：

- `justify` —— 处理_列_。
- `align` —— 处理_行_。
- `content` —— 处理_网格结构_。
- `items` —— 处理网格结构内部的 _DOM 节点_。

最后，除了 `justify-self`，我们还有 `align-self`。这个属性控制单个网格项目在其单元格内的垂直位置。

### 两行代码的居中技巧

最后还有一件事我想展示给你。这是我在 CSS Grid 里最喜欢的小技巧之一。

只靠两个 CSS 属性，我们就能让一个子元素在容器内水平、垂直双向居中：

place-content:

start center end

```
.parent {
  display: grid;
  place-content: center;
}
```

R1

C1

R1

C1

子元素

显示透视

`place-content` 属性是一个简写。它是下面这段代码的语法糖：

复制到剪贴板

```
.parent {
  justify-content: center;
  align-content: center;
}
```

如我们已经了解的，`justify-content` 控制列的位置，`align-content` 控制行的位置。在这个场景中，我们有一个只包含单个子元素的隐式网格，因此最终得到一个 1×1 的网格。`place-content: center` 把那一行和那一列都推到中间。

在现代 CSS 中把 div 居中的办法有很多，但据我所知，这是唯一一个只需要两条 CSS 声明的办法！

## 冰山一角

在本教程中，我们涵盖了 CSS Grid 布局算法中最基础的一些部分，但说实话，还有_太多东西_我们没有谈到！

如果你觉得这篇博客文章有帮助，你可能会有兴趣知道，我制作了一份讲得_深入得多_的完整学习资源。它叫 [CSS for JavaScript Developers](https://css-for-js.dev/)。

[![图片 4：CSS for JavaScript Developers](https://www.joshwcomeau.com/images/the-importance-of-learning-css/css-for-js-banner.png)](https://css-for-js.dev/)

这门课程使用的技术和我的博客相同，因此里面满满都是交互式讲解。但除此之外，还有短小精悍的视频、练习题、源自真实场景的项目，甚至还有几个小游戏。

如果你觉得这篇博客文章有帮助，_你一定会喜欢这门课_。它采用类似的思路，但覆盖的是整门 CSS 语言，并且配上了动手练习，确保你真的在学到新技能。

它专为使用 React/Angular/Vue 这类 JS 框架的人而打造。课程 80% 的篇幅聚焦在 CSS 基础上，但我们也会看到如何把这些基础融入现代 JS 应用、如何组织我们的 CSS，诸如此类。

如果你在 CSS 上感到吃力，我希望你去看看。在 CSS 上建立信心是_能改变局面的事_，尤其是当你已经熟悉 HTML 和 JS 的时候。当你凑齐了这三件套，保持心流、真正享受开发 Web 应用就会容易得多。

你可以在这里了解更多：

- [CSS for JavaScript Developers](https://css-for-js.dev/)

希望你觉得本教程有用。❤️

### 最后更新于

2026 年 11 月 20 日

---

> 原文：[An Interactive Guide to CSS Grid](https://www.joshwcomeau.com/css/interactive-guide-to-grid/)
