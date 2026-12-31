---
description: 可视化解释作用域与作用域链：词法环境、闭包与变量查找。
date: 2019-11-20
tags:
  - javascript
  - scope
  - closure
---

# JavaScript 可视化：作用域（作用域链）

该讲作用域链了 🕺🏼 这篇文章里我假设你已经了解执行上下文的基础知识：不过我很快也会写一篇关于它的文章 😃

---

来看看下面这段代码：

```
const name = "Lydia"
const age = 21
const city = "San Francisco"

function getPersonInfo() {
  const name = "Sarah"
  const age = 22

  return `${name} is ${age} and lives in ${city}`
}

console.log(getPersonInfo())
```

我们调用了 `getPersonInfo` 函数，它返回一个包含 `name`、`age` 和 `city` 变量值的字符串：  
`Sarah is 22 and lives in San Francisco`。但是，`getPersonInfo` 函数里并没有一个叫 `city` 的变量 🤨？它怎么知道 `city` 的值呢？

首先，会为不同的上下文分配内存空间。我们有默认的**全局上下文**（浏览器中是 `window`，Node 中是 `global`），以及被调用的 `getPersonInfo` 函数的**局部上下文**。每个上下文还拥有一个**作用域链**。

对于 `getPersonInfo` 函数，作用域链大概长这样（别担心，现在还不需要完全看懂）：

[![Image 24: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F89b9buizhevs0jf6djyn.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F89b9buizhevs0jf6djyn.png)

作用域链基本上是一条「引用链」，这些引用指向一些对象，而这些对象持有在该执行上下文中可引用的值（以及其他作用域）。(⛓：「嘿，这些就是你在当前上下文里可以引用的所有值」。) 作用域链在创建执行上下文时被创建，也就是说它是在运行时创建的！

不过，这篇文章不会讲*活动对象*（activation object），也不会泛泛地讲执行上下文，我们只聚焦于作用域！在下面的例子里，执行上下文中的键／值对表示的就是作用域链对变量的引用。

[![Image 25: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fiala2et7bg9bgdj4c2lg.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fiala2et7bg9bgdj4c2lg.png)

全局执行上下文的作用域链引用了 3 个变量：值为 `Lydia` 的 `name`、值为 `21` 的 `age`，以及值为 `San Francisco` 的 `city`。在局部上下文中，我们引用了 2 个变量：值为 `Sarah` 的 `name`，以及值为 `22` 的 `age`。

当我们试图访问 `getPersonInfo` 函数中的变量时，引擎首先检查局部的这条作用域链。

[![Image 26: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fxn17f0t54acz8tiq7122.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fxn17f0t54acz8tiq7122.gif)

局部作用域链引用了 `name` 和 `age`！`name` 的值是 `Sarah`，`age` 的值是 `22`。但现在，当它试图访问 `city` 时会发生什么？

为了找到 `city` 的值，引擎会「沿着作用域链向下走」。这基本上就是说，引擎不会那么轻易放弃：它会努力帮你看能不能在局部作用域所引用的外部作用域（在这个例子里是**全局对象**）中找到变量 `city` 的值。

[![Image 27: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fz9iclg23rmbpts7meoq6.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fz9iclg23rmbpts7meoq6.gif)

在全局上下文中，我们声明了值为 `San Francisco` 的变量 `city`，因此它持有对变量 `city` 的引用。现在我们拿到了这个变量的值，`getPersonInfo` 函数就可以返回字符串 `Sarah is 22 and lives in San Francisco` 🎉

---

我们可以沿着作用域链向*下*走，但不能向*上*走。（好吧，这可能有点让人困惑，因为有些人把「下」说成「上」，所以我换个说法：你可以去**外层**作用域，但不能去更内层的……（内内层..？）作用域。我喜欢把它想象成某种瀑布：

[![Image 28: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fdoq46yc6nuiam51evy44.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fdoq46yc6nuiam51evy44.png)

或者更深一点：

[![Image 29: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Frece2zj4pb4w1fn56q5k.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Frece2zj4pb4w1fn56q5k.png)

---

我们拿这段代码作为例子。

[![Image 30: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F0z6342b72f3n6v6ufafk.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F0z6342b72f3n6v6ufafk.png)

它几乎和前面一样，但有一个很大的不同：现在我们*只*在 `getPersonInfo` 函数里声明了 `city`，而*没有*在全局作用域里声明。我们也没有调用 `getPersonInfo` 函数，所以也没有创建局部上下文。但我们仍然试图在全局上下文中访问 `name`、`age` 和 `city` 的值。

[![Image 31: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ff3wvlo4c3gqf3mve1g0n.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ff3wvlo4c3gqf3mve1g0n.gif)

它抛出了 `ReferenceError`！它在全局作用域里找不到对名为 `city` 的变量的引用，也没有外层作用域可以继续查找，而且它**不能**沿着作用域链向*上*走。

这样一来，你就可以用作用域来「保护」你的变量，并复用变量名。

---

除了全局作用域和局部作用域，还有**块级作用域**。用 `let` 或 `const` 关键字声明的变量，其作用域被限定在最近的一对花括号 (`{``}`) 内。

```
const age = 21

function checkAge() {
  if (age < 21) {
    const message = "You cannot drink!"
    return message
  } else {
    const message = "You can drink!"
    return message
  }
}
```

你可以把这些作用域想象成：

[![Image 32: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F75n1vpm7z4d8924cnvje.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F75n1vpm7z4d8924cnvje.png)

我们有一个全局作用域、一个函数作用域，以及两个块级作用域。我们能够声明两次变量 `message`，因为这两个变量的作用域被限定在各自的花括号内。

---

快速回顾一下：

- 你可以把「作用域链」看作一条引用链，指向当前上下文中我们可以访问的值。
- 作用域还让复用作用域链更下方定义过的变量名成为可能，因为它只能沿着作用域链向*下*走，不能向*上*走。

关于作用域（链）就讲到这里！这个话题还有很多可说的，所以等我有空闲时间可能会补充一些额外内容。如果有什么让你困惑的地方，尽管提问，我很乐意帮忙！💕

---

> 原文：[JavaScript Visualized: Scope (Chain)](https://dev.to/lydiahallie/javascript-visualized-scope-chain-13pd)
