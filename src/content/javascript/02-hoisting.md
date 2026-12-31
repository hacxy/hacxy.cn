---
description: 可视化解释变量提升：执行上下文、创建阶段与暂时性死区。
date: 2019-11-20
tags:
  - javascript
  - hoisting
---

# JavaScript 可视化：变量提升

变量提升（hoisting）是每个 JS 开发者都听过的术语，因为你 Google 那个烦人的报错，最终落到 StackOverflow 上，那里有人告诉你这个错误是由*变量提升*导致的 🙃 那么，什么是变量提升？（顺便说一句，*作用域*会在另一篇文章里讲，我喜欢让文章保持简短聚焦）

如果你是 JavaScript 新手，你可能遇到过一些「诡异」的行为：有些变量莫名其妙地是 `undefined`、抛出 `ReferenceError` 等等。变量提升常常被解释成*把变量和函数放到文件顶部*，但其实不是这样的，尽管行为看起来确实像 😃

当 JS 引擎拿到我们的脚本时，它做的第一件事就是为代码中的数据**分配内存**。此时还没有任何代码被执行，它只是在为执行做准备工作。函数声明和变量的存储方式是不同的。函数存储的是**对整个函数的引用**。

[![Image 22](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif7.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif7.gif)

变量就有点不一样了。ES6 引入了两个新的变量声明关键字：`let` 和 `const`。用 `let` 或 `const` 关键字声明的变量会被存储为*未初始化*状态。

[![Image 23](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif8.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif8.gif)

用 `var` 关键字声明的变量会被存储为默认值 `undefined`。

[![Image 24](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif9.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif9.gif)

现在创建阶段结束了，我们可以真正执行代码了。让我们看看，如果在声明函数或任何变量之前，在文件顶部放 3 条 console.log 语句，会发生什么。

由于函数存储的是对整个函数代码的引用，我们甚至可以在*创建*它的那一行之前就调用它！🔥

[![Image 25](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif16.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif16.gif)

当我们在声明之前引用一个用 `var` 声明的变量时，它只会返回存储时的默认值：`undefined`！不过，这有时会导致「意料之外」的行为。大多数情况下，这意味着你并非有意地引用了它（你大概并不希望它真的是 `undefined`）😬

[![Image 26](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif17.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif17.gif)

为了防止像 `var` 那样不小心引用到一个 `undefined` 的变量，当我们试图访问*未初始化*的变量时，就会抛出 `ReferenceError`。在其真正声明之前的那个「区域」，叫做**暂时性死区**：在初始化之前，你不能引用这些变量（这也包括 ES6 的 class！）。

[![Image 27](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif18.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif18.gif)

当引擎经过我们真正声明这些变量的那一行时，内存中的值会被替换成我们实际声明的值。

（哎呀，我现在才发现这里应该是第 7 张图。我会尽快更新 😬）  
[![Image 28](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif12.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif12.gif)

---

讲完了！🎉 快速回顾一下：

- 在执行代码之前，函数和变量就已经被存储在某个执行上下文的内存中了。这就叫*变量提升*。
- 函数存储的是对整个函数的引用，用 `var` 声明的变量存储的值是 `undefined`，而用 `let` 和 `const` 声明的变量则被存储为*未初始化*状态。

希望通过了解执行代码时到底发生了什么，*变量提升*这个词对你说来不再那么模糊了。一如既往，如果还是不太明白也不用担心，你用得越多就会越自如。需要帮助的话尽管问我，我很乐意帮你！😃

---

> 原文：[JavaScript Visualized: Hoisting](https://dev.to/lydiahallie/javascript-visualized-hoisting-478h)
