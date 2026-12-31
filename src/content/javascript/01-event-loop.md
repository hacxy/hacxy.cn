---
description: 用可视化方式讲清事件循环：调用栈、Web API、任务队列与微任务。
date: 2019-11-20
tags:
  - javascript
  - event-loop
  - async
---

# JavaScript 可视化：事件循环

如果你是在 2024 年（或更晚）看到这篇文章，这里有一篇更新过的博客文章!\]([https://lydiahallie.com/blog/event-loop](https://lydiahallie.com/blog/event-loop))

---

哎呀，事件循环。这是每个 JavaScript 开发者都不得不以某种方式打交道的概念之一，但一开始理解起来可能会有点绕。我是一个视觉型学习者，所以我想试着用可视化帮你解释它——通过低分辨率的 gif，毕竟这是 2019 年，而 gif 不知怎么还是模糊带马赛克的。

但首先，什么是事件循环，你为什么要在意它？

JavaScript 是**单线程**的：一次只能运行一个任务。通常这没什么大不了的，但现在想象一下你在运行一个需要 30 秒的任务……对……在那 30 秒里，我们什么都得等着，其他任何事都发生不了（JavaScript 默认运行在浏览器的主线程上，所以整个 UI 都会卡住）😬 都 2019 年了，没人想要一个又慢又没响应的网站。

幸运的是，浏览器提供了一些 JavaScript 引擎本身并不具备的能力：Web API。这包括 DOM API、`setTimeout`、HTTP 请求等等。它可以帮我们实现一些异步的、非阻塞的行为 🚀

当我们调用一个函数时，它会被添加到所谓的 call stack（调用栈）中。调用栈是 JS 引擎的一部分，并不是浏览器独有的。它是一个栈，也就是说先进后出（想象一摞煎饼）。当一个函数返回值时，它就会从栈中弹出 👋

[![Image 21](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgid1.6.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgid1.6.gif)

`respond` 函数返回了一个 `setTimeout` 函数。`setTimeout` 是由 Web API 提供给我们的：它让我们可以延迟任务而不阻塞主线程。我们传给 `setTimeout` 函数的那个回调函数，也就是箭头函数 `() => { return``'``Hey``'` }` 会被添加到 Web API 中。与此同时，`setTimeout` 函数和 respond 函数会从栈中弹出，因为它们都已经返回了自己的值！

[![Image 22](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif2.1.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif2.1.gif)

在 Web API 中，定时器会运行我们传入的第二个参数那么长的时间，也就是 1000ms。回调并不会立即被添加到调用栈，而是被送到所谓的 queue（队列）里。

[![Image 23](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif3.1.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif3.1.gif)

这里可能有点让人困惑：这并不意味着回调函数在 1000ms 后就被添加到调用栈了（从而返回一个值）！它只是在 1000ms 后被添加到了*队列*中。但队列就是队列，函数得等轮到它才行！

现在，终于到了我们都在等的那一刻……该事件循环执行它唯一的任务了：**把队列和调用栈连接起来**！如果调用栈是**空的**，也就是所有之前调用的函数都已经返回了值并从栈中弹出，那么队列里的*第一个元素*就会被添加到调用栈。在这个例子里，没有其他函数被调用，意味着当回调函数成为队列的第一个元素时，调用栈是空的。

[![Image 24](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif4.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif4.gif)

回调被添加到调用栈，被执行，返回一个值，然后从栈中弹出。

[![Image 25](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif5.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif5.gif)

---

读文章很有趣，但只有反复动手实践，你才能真正对它得心应手。试着想一想，如果我们运行下面的代码，控制台会打印出什么：

```
const foo = () => console.log("First");
const bar = () => setTimeout(() => console.log("Second"), 500);
const baz = () => console.log("Third");

bar();
foo();
baz();
```

想到了吗？让我们快速看看在浏览器中运行这段代码时发生了什么：

[![Image 26](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif14.1.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdevtolydiahallie.s3-us-west-1.amazonaws.com%2Fgif14.1.gif)

1.  我们调用 `bar`。`bar` 返回了一个 `setTimeout` 函数。
2.  我们传给 `setTimeout` 的回调被添加到 Web API，`setTimeout` 函数和 `bar` 从调用栈中弹出。
3.  定时器运行，与此同时 `foo` 被调用并打印 `First`。`foo` 返回（undefined），`baz` 被调用，然后回调被添加到队列。
4.  `baz` 打印 `Third`。事件循环看到 `baz` 返回后调用栈为空，随后回调被添加到调用栈。
5.  回调打印 `Second`。

---

希望这能让你对事件循环稍微自在一点！如果它看起来还是有点混乱，别担心，最重要的是**理解某些错误/行为是从哪里来的**，这样你才能**高效地用正确的关键词去 Google**，最终落到正确的 Stack Overflow 页面上 💪🏼 如果有任何问题，随时来找我！

---

> 原文：[JavaScript Visualized: Event Loop](https://dev.to/lydiahallie/javascript-visualized-event-loop-3dif)
