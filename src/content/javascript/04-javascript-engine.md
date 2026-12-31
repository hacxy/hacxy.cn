---
description: 可视化解释 JavaScript 引擎：解析、内存堆、调用栈与执行流程。
date: 2019-12-13
tags:
  - javascript
  - engine
---

# JavaScript 可视化：JavaScript 引擎

JavaScript 很酷（别来杠我），但机器究竟是怎么理解你写的代码的？作为 JavaScript 开发者，我们通常不需要自己跟编译器打交道。不过，了解 JavaScript 引擎的*基础知识*，看看它如何处理我们写得亲切可读的 JS 代码、并把它变成机器能理解的东西，绝对是有益的！🥳

| **注意：** 这篇文章主要基于 Node.js 和基于 Chromium 的浏览器所使用的 V8 引擎。

---

HTML 解析器遇到一个带有 src 的 `script` 标签。这份源码的代码会从**网络**、**缓存**或已安装的**service worker** 中加载。响应就是所请求的脚本，形式为**字节流**，这由字节流解码器负责处理！**字节流解码器**会在字节流被下载的同时对其进行解码。

[![Image 22: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fuploads%2Farticles%2Ffb551fh9m1wdn8whtlyz.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fuploads%2Farticles%2Ffb551fh9m1wdn8whtlyz.gif)

---

字节流解码器从解码后的字节流中创建**token**。举个例子，`0066` 解码为 `f`，`0075` 解码为 `u`，`006e` 解码为 `n`，`0063` 解码为 `c`，`0074` 解码为 `t`，`0069` 解码为 `i`，`006f` 解码为 `o`，接着 `006e` 解码为 `n`，后面跟着一个空白字符。看起来你写的是 `function`！这是 JavaScript 里的保留关键字，于是一个 token 被创建出来，并被发送给解析器（以及*预解析器*，我在 gif 里没有讲到它，但后面会解释）。字节流剩下的部分也是同样处理。

[![Image 23: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fbic727jhzu0i8uep8v0k.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fbic727jhzu0i8uep8v0k.gif)

---

引擎使用了两个解析器：**预解析器**（pre-parser）和**解析器**（parser）。为了减少加载网站所需的时间，引擎会尽量避免解析那些当下不需要的代码。预解析器处理之后可能会用到的代码，而解析器处理当下就需要的代码！如果某个函数只会在用户点击按钮之后才被调用，那就没必要为了加载网站而立即编译这段代码。如果用户最终点了按钮、需要用到那段代码，它就会被发送给解析器。

解析器会根据从字节流解码器收到的 token 创建节点。借助这些节点，它构建出一棵抽象语法树，也就是 AST。🌳

[![Image 24: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fsgr7ih6t7zm2ek28rtg6.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fsgr7ih6t7zm2ek28rtg6.gif)

---

接下来，轮到**解释器**了！解释器遍历 AST，并根据 AST 中包含的信息生成**字节码**。一旦字节码全部生成完毕，AST 就会被删除，从而释放内存空间。终于，我们得到了机器可以处理的东西！🎉

[![Image 25: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fi5f0vmcjnkhireehicyn.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fi5f0vmcjnkhireehicyn.gif)

---

字节码虽然快，但还能更快。在字节码运行的过程中，信息会被不断生成。它可以检测某种行为是否经常发生，以及所使用的数据类型。也许你已经把某个函数调用了好几十次：是时候优化它，让它跑得更快了！🏃🏽‍♀️

字节码会连同生成的类型反馈一起被发送给**优化编译器**。优化编译器会接收字节码和类型反馈，并据此生成高度优化的机器码。🚀

[![Image 26: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fongt4qftovd82sp2vihk.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fongt4qftovd82sp2vihk.gif)

---

JavaScript 是动态类型语言，这意味着数据的类型可以经常变化。如果 JavaScript 引擎每次都要检查某个值是什么数据类型，那会极其缓慢。

为了减少解释代码所需的时间，优化后的机器码只处理引擎在运行字节码时见过的那些情况。如果我们反复使用某段代码，而它每次都返回*相同*的数据类型，那么优化后的机器码就可以直接复用，从而加快速度。不过，由于 JavaScript 是动态类型的，同一段代码也可能突然返回另一种类型的数据。如果发生这种情况，机器码就会被反优化（de-optimize），引擎则回退到解释执行生成的字节码。

假设某个函数被调用了 100 次，而且到目前为止它总是返回相同的值。它就会*假定*在你第 101 次调用它时也会返回这个值。

假设我们有下面这个 sum 函数，到目前为止它每次被调用时传入的参数都是数值：

[![Image 27](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fdhiaau4lo3n457yqud4o.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fdhiaau4lo3n457yqud4o.png)

它返回数字 `3`！下次我们调用它时，它会假定我们又是用两个数值来调用它的。

如果确实如此，就不需要做动态查找，可以直接复用优化后的机器码。反之，如果这个假设不成立，它就会退回原始的字节码，而不是优化后的机器码。

举个例子，下次我们调用它时，传进去的是一个字符串而不是数字。由于 JavaScript 是动态类型的，我们可以这样做而不会报任何错！

[![Image 28](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fzugnjsg813urbj6vr4iy.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fzugnjsg813urbj6vr4iy.png)

这意味着数字 `2` 会被强制转换成字符串，函数最终返回的会是字符串 `"12"`。它会退回到解释执行字节码，并更新类型反馈。

---

希望这篇文章对你有用！😊 当然，引擎还有很多部分是我在这篇文章里没有讲到的（内存堆、调用栈等等），以后可能会再补上！如果你对 JavaScript 的内部实现感兴趣，我非常鼓励你自己去做些研究，V8 是开源的，并且有一些很棒的文档介绍它在底层是如何工作的！🤖

[V8 Docs](https://v8.dev/) || [V8 Github](https://github.com/v8/v8) || [Chrome University 2018: Life Of A Script](https://www.youtube.com/watch?v=voDhHPNMEzg&t=729s%3Cbr%3E%0A)

---

随时来找我！**[Twitter](https://www.twitter.com/lydiahallie) || [Instagram](https://www.instagram.com/theavocoder) || [GitHub](https://www.github.com/lydiahallie) || [LinkedIn](https://www.linkedin.com/in/lydia-hallie)**

FAQ：我是用 Keynote 做这些动画然后录屏的 lol。欢迎把这篇文章翻译成你的语言，非常感谢你这么做！只要保留原文的链接，并且告诉我你翻译了它就行，拜托了！😊

---

> 原文：[JavaScript Visualized: the JavaScript Engine](https://dev.to/lydiahallie/javascript-visualized-the-javascript-engine-4cdf)
