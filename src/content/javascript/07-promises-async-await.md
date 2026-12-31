---
description: 可视化解释 Promise 与 async/await：状态机、微任务队列与执行顺序。
date: 2020-04-14
tags:
  - javascript
  - promise
  - async
---

# JavaScript 可视化：Promise 与异步/等待

如果你是在 2024 年（或更晚）来到这里的，这里有一个更新版的视频：

---

你有没有遇到过那种……就是不按你预期运行的 JS 代码？也许感觉函数在随机、不可预测的时间点被执行，或者执行被延迟了。那有可能你面对的是 ES6 引入的一个很酷的新特性：**Promise**！

我多年前的好奇心终于有了回报，我的不眠之夜又一次给了我时间来做些动画。是时候聊聊 Promise 了：你**为什么**要用它，它在**底层**是怎么工作的，以及如何用最**现代**的方式写出它们。

> 如果你还没读过我上一篇关于 JavaScript 事件循环的文章，先读一下可能会有帮助！我会再次讲到事件循环，并假设你对调用栈、Web API 和队列有基本的了解，不过这一次我们还会覆盖一些令人兴奋的额外特性 🤩

---

如果你对 Promise 已经比较熟悉了，这里有一些快捷跳转，能帮你省下宝贵的滚动时间。

---

---

### [](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke#introduction)[](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke)简介

写 JavaScript 时，我们经常要处理一些依赖其他任务的任务！假设我们想获取一张图片、压缩它、加一个滤镜，然后保存它 📸

我们要做的第一件事，是_获取_那张我们想编辑的图片。一个 `getImage` 函数可以搞定这件事！只有在这张图片加载成功之后，我们才能把它的值传给 `resizeImage` 函数。当图片成功调整尺寸之后，我们想在 `applyFilter` 函数里给它应用一个滤镜。在图片被压缩、并且我们加上了滤镜之后，我们想保存这张图片，同时让用户知道一切都正常完成！🥳

最后，我们会得到类似这样的东西：

[![Image 1](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fixceqsql5hpdq8txx43s.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fixceqsql5hpdq8txx43s.png)

嗯……你注意到什么了吗？虽然……_也还行_，但算不上好。我们最终得到了许多嵌套的回调函数，每一个都依赖前一个回调函数。这通常被称为[_回调地狱_](http://callbackhell.com/)，因为我们得到了大量嵌套的回调函数，让代码变得相当难读！

幸运的是，现在我们有了叫 **Promise** 的东西来帮忙！我们来看看 Promise 是什么，以及它在这种场景下能怎么帮我们！😃

---

### [](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke#promise-syntax)[](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke)Promise 语法

ES6 引入了 **Promise**。在很多教程里，你会读到类似这样的话：

> 「Promise 是一个占位符，代表某个将来可能 resolve 也可能 reject 的值」

嗯……这样的解释从来没让我更明白过。事实上它只让我觉得 Promise 是一种奇怪、模糊、不可预测的魔法。所以我们来看看 Promise _到底_是什么。

我们可以用一个接收回调的 `Promise` 构造函数来创建 Promise。不错，我们试试看！

[![Image 2: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F79zi452hphe7ecylhozy.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F79zi452hphe7ecylhozy.gif)

等等，哇，刚刚返回了什么？

一个 `Promise` 是一个对象，它包含一个**状态**（`[[PromiseStatus]]`）和一个**值**（`[[PromiseValue]]`）。在上面的例子里，你可以看到 `[[PromiseStatus]]` 的值是 `"pending"`，而 Promise 的值是 `undefined`。

别担心——你永远不需要直接和这个对象打交道，你甚至无法访问 `[[PromiseStatus]]` 和 `[[PromiseValue]]` 属性！不过，这些属性的值在处理 Promise 时很重要。

---

`PromiseStatus` 的值，也就是**状态**（state），可以是三种值之一：

- ✅ `fulfilled`：Promise 已经被 `resolved`（已兑现）。一切顺利，Promise 内部没有发生错误 🥳
- ❌ `rejected` ：Promise 已经被 `rejected`（已拒绝）。啊，出了点问题……
- ⏳ `pending`：Promise 还没有 resolve 也没有 reject，它仍然处于 `pending`（待定）状态。

好，这些听起来都不错，但 Promise 的状态_什么时候_是 `"pending"`、`"fulfilled"` 或 `"rejected"` 呢？这个状态到底为什么重要？

在上面的例子里，我们只是给 `Promise` 构造函数传了一个简单的回调函数 `() => {}`。然而这个回调函数其实会收到两个参数。第一个参数的值，通常叫做 `resolve` 或 `res`，是当 Promise 应该 **resolve** 时要被调用的方法。第二个参数的值，通常叫做 `reject` 或 `rej`，是当 Promise 应该 **reject**、出了问题时要被调用的方法。

[![Image 3](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fduen4peq0bdr55cka5ya.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fduen4peq0bdr55cka5ya.png)

我们来看看调用 `resolve` 或 `reject` 方法时打印出什么！在我的例子里，我把 `resolve` 方法叫做 `res`，把 `reject` 方法叫做 `rej`。

[![Image 4](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fz0b9v0h7aiq073l5tl2l.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fz0b9v0h7aiq073l5tl2l.gif)

太棒了！我们终于知道怎么摆脱 `"pending"` 状态和 `undefined` 值了！如果我们调用了 `resolve` 方法，Promise 的**状态**就是 `"fulfilled"`；如果我们调用了 `rejected` 方法，Promise 的状态就是 `"rejected`"。

Promise 的**值**，也就是 `[[PromiseValue]]` 的值，就是我们作为参数传给 `resolved` 或 `rejected` 方法的那个值。

> 有趣的小知识：我让 Jake Archibald 帮我审阅了这篇文章，他居然指出 Chrome 里有个 bug，会把状态显示成 `"resolved"` 而不是 `"fulfilled"`。多亏了 [Mathias Bynens](https://twitter.com/mathias)，它现在在 Canary 里已经修好了！🥳🕺🏼

---

好，现在我们对如何操控那个模糊的 `Promise` 对象稍微多了解了一点。但它是用来干什么的呢？

在开头部分，我举了一个获取图片、压缩它、加滤镜、再保存它的例子！最终它变成了一团嵌套回调的乱麻。

幸运的是，Promise 能帮我们解决这个问题！首先，我们重写整个代码块，让每个函数都改为返回一个 `Promise`。

如果图片加载完成、一切顺利，我们就用加载好的图片来 **resolve** 这个 Promise！否则，如果加载文件时某处出错，我们就用发生的错误来 **reject** 这个 Promise。

[![Image 5](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fiebp0rzfnfqsrmmjplme.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fiebp0rzfnfqsrmmjplme.png)

我们来看看在终端里运行它会怎样！

[![Image 6](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fwsu5nn26dp4elcwh764m.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fwsu5nn26dp4elcwh764m.gif)

不错！正如我们预期的那样，返回了一个 Promise，它的值就是解析后的数据。

但……接下来呢？我们不关心整个 Promise 对象，我们只关心数据的值！幸运的是，有一些内置方法可以拿到 Promise 的值。我们可以给一个 Promise 挂上 3 个方法：

- `.then()`：在 Promise _resolved_ 之后被调用。
- `.catch()`：在 Promise _rejected_ 之后被调用。
- `.finally()`：_总是_会被调用，无论 Promise 是 resolved 还是 rejected。

[![Image 7](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fmu1aqqnyfjsfon5hwrtw.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fmu1aqqnyfjsfon5hwrtw.png)

`.then` 方法接收传给 `resolve` 方法的值。

[![Image 8](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F11vxhn9cun7stpjbdi80.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F11vxhn9cun7stpjbdi80.gif)

`.catch` 方法接收传给 `rejected` 方法的值

[![Image 9](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fv5y24jz4u89flazvdyn4.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fv5y24jz4u89flazvdyn4.gif)

终于，我们在不持有整个 Promise 对象的情况下，拿到了被 Promise resolve 的值！现在我们可以拿这个值做任何想做的事。

---

顺便说一下，如果你确定一个 Promise 一定会 resolve 或者一定会 reject，你可以写 `Promise.resolve` 或 `Promise.reject` ，并传入你想用来 reject 或 resolve 那个 Promise 的值！

[![Image 10: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F90hxwjfadzslvdbkr4l8.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F90hxwjfadzslvdbkr4l8.png)

在接下来的例子里你会经常看到这种写法 😄

---

在 `getImage` 这个例子里，我们最终不得不嵌套多个回调才能让它们依次执行。幸运的是，`.then` 处理函数能帮我们解决这个！🥳

`.then` 本身的结果也是一个 Promise 值。这意味着我们可以想链多少个 `.then` 就链多少个：上一个 `then` 回调的结果会作为参数传给下一个 `then` 回调！

[![Image 11](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fi6busbetmoya9vny2eku.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fi6busbetmoya9vny2eku.png)

在 `getImage` 这个例子里，我们可以链上多个 `then` 回调，把处理好的图片传给下一个函数！我们不再得到一堆嵌套的回调，而是得到一条干净的 `then` 链。

[![Image 12](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fu9l3lxwxlxgv2edv79xh.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fu9l3lxwxlxgv2edv79xh.png)

完美！这种写法已经比嵌套回调好看多了。

---

## [](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke#microtasks-and-macrotasks)[](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke)微任务与（宏）任务

好，我们现在稍微更了解怎么创建 Promise、怎么从 Promise 里取出值了。我们往脚本里再加些代码，然后重新运行：

[![Image 13](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fey4ubnv5yjgi6hbh97xq.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fey4ubnv5yjgi6hbh97xq.gif)

等等什么？！🤯

首先打印出了 `Start!`。好吧，这个我们能预料到：`console.log('Start!')` 就在第一行！然而，第二个打印出来的值是 `End!`，而_不是_那个已 resolve 的 Promise 的值！只有在 `End!` 被打印之后，Promise 的值才被打印出来。这是怎么回事？

我们终于见识到了 Promise 真正的力量！🚀 尽管 JavaScript 是单线程的，我们仍然可以用一个 `Promise` 加入异步行为！

---

但等等，我们之前不是见过这个吗？🤔 在 [JavaScript 事件循环](https://dev.to/lydiahallie/javascript-visualized-event-loop-3dif) 那篇文章里，我们不是也能用 `setTimeout` 这类浏览器原生方法来制造某种异步行为吗？

是的！不过在事件循环里，其实有两种队列：**（宏）任务队列**（也简称**任务队列**）和**微任务队列**。（宏）任务队列用于存放**（宏）任务**，而微任务队列用于存放**微任务**。

那么什么是_（宏）任务_，什么是_微任务_？虽然实际种类比我这里要讲的多一些，但最常见的都在下面的表格里！

（宏）任务`setTimeout` | `setInterval` | `setImmediate`
微任务`process.nextTick` | `Promise callback` | `queueMicrotask`

啊哈，我们在微任务列表里看到了 `Promise`！😃 当一个 `Promise` resolve 并调用它的 `then()`、`catch()` 或 `finally()` 方法时，方法里的回调会被加入**微任务队列**！这意味着 `then()`、`catch()` 或 `finally()` 方法里的回调不会被立即执行，这实际上就是给我们的 JavaScript 代码加上了某种异步行为！

那么 `then()`、`catch()` 或 `finally()` 的回调究竟_何时_执行？事件循环给任务分配了不同的优先级：

1.  所有当前在**调用栈**里的函数都会被执行。当它们返回一个值时，就会从栈中弹出。
2.  当调用栈为空时，_所有_排队的**微任务**会被逐个弹到调用栈上并执行！（微任务自身也可能返回新的微任务，实际上会形成一个无限的微任务循环 😬）
3.  如果调用栈和微任务队列都空了，事件循环会检查（宏）任务队列上是否还有任务。这些任务会被弹到调用栈上、执行、然后弹出！

---

我们来看一个简单的例子，只用到：

- `Task1`：立即被加入调用栈的函数，比如在代码里直接调用它。
- `Task2`、`Task3`、`Task4`：微任务，比如 Promise 的 `then` 回调，或者用 `queueMicrotask` 添加的任务。
- `Task5`、`Task6`：（宏）任务，比如 `setTimeout` 或 `setImmediate` 的回调

[![Image 14](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F42eatw03fcha0e1qcrf0.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F42eatw03fcha0e1qcrf0.gif)

首先，`Task1` 返回了一个值，然后从调用栈弹出。接着，引擎检查微任务队列里排队的任务。当所有任务都被放到调用栈上并最终弹出之后，引擎再去检查（宏）任务队列上的任务，它们被弹到调用栈上，并在返回值时被弹出。

好好了，粉色方块看够了。我们用真实代码来试试！

[![Image 15](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fg61wwyi8wchk2hpzeq4u.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fg61wwyi8wchk2hpzeq4u.png)

这段代码里，我们有一个宏任务 `setTimeout`，以及一个微任务 Promise 的 `then()` 回调。现在引擎执行到了 `setTimeout` 函数这一行。我们一步步运行这段代码，看看会打印出什么！

---

> 小提示——在接下来的例子里，我会展示 `console.log`、`setTimeout` 和 `Promise.resolve` 这类方法被加入调用栈。它们其实是内部方法，并不会真的出现在堆栈跟踪里——所以如果你用调试器时哪儿都看不到它们，不用慌！这样只是为了在不加一堆样板代码的情况下把概念讲得更清楚 🙂

在第一行，引擎遇到 `console.log()` 方法。它被加入调用栈，随后把值 `Start!` 打印到控制台。然后这个方法从调用栈弹出，引擎继续执行。

[![Image 16](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F6cbjuexvy6z9ltk0bi18.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F6cbjuexvy6z9ltk0bi18.gif)

引擎遇到 `setTimeout` 方法，它被弹到调用栈上。`setTimeout` 方法是浏览器原生的：它的回调函数（`() => console.log('In timeout')`）会被加入 Web API，直到计时结束。尽管我们给计时器传的值是 `0`，这个回调仍然会先被推到 Web API，然后才被加入**（宏）任务队列**：`setTimeout` 是一个宏任务！

[![Image 17](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fyqoemb6f32lvovge8yrp.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fyqoemb6f32lvovge8yrp.gif)

---

引擎遇到 `Promise.resolve()` 方法。`Promise.resolve()` 方法被加入调用栈，随后它以值 `Promise!` resolve。它的 `then` 回调函数被加入**微任务队列**。

[![Image 18](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F6wxjxduh62fqt531e2rc.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F6wxjxduh62fqt531e2rc.gif)

---

引擎遇到 `console.log()` 方法。它被立即加入调用栈，随后把值 `End!` 打印到控制台，从调用栈弹出，引擎继续执行。

[![Image 19](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fa6jk0exl137yka3oq9k4.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fa6jk0exl137yka3oq9k4.gif)

引擎发现调用栈现在空了。既然调用栈为空，它就去检查**微任务队列**里是否有排队的任务！确实有，那个 Promise 的 `then` 回调正等着轮到它！它被弹到调用栈上，随后打印出 Promise 已 resolve 的值：在这个例子里就是字符串 `Promise!`。

[![Image 20](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Flczn4fca41is4vpicr6w.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Flczn4fca41is4vpicr6w.gif)

引擎发现调用栈为空，于是再次检查微任务队列，看是否还有任务在排队。没有，微任务队列已经完全空了。

现在该检查**（宏）任务队列**了：`setTimeout` 的回调还在那儿等着！`setTimeout` 回调被弹到调用栈上。这个回调函数返回 `console.log` 方法，于是打印出字符串 `"In timeout!"`。然后 `setTimeout` 回调从调用栈弹出。

[![Image 21](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fp54casaaz9oq0g8ztpi5.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fp54casaaz9oq0g8ztpi5.gif)

终于，全部完成了！🥳 看来我们之前看到的输出其实并没那么出人意料。

---

## [](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke#asyncawait)[](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke) 异步/等待（Async/Await）

ES7 引入了一种新方式，用来在 JavaScript 中加入异步行为，并让处理 Promise 变得更简单！随着 `async` 和 `await` 关键字的出现，我们可以创建**异步**函数，它们会隐式地返回一个 Promise。但……这要怎么做呢？😮

之前我们看到，我们可以用 `Promise` 对象显式地创建 Promise，无论是写 `new Promise(() => {})`、`Promise.resolve`，还是 `Promise.reject`。

现在我们不必再显式地使用 `Promise` 对象，而是可以创建_隐式_返回一个对象的异步函数！这意味着我们再也不用自己写任何 `Promise` 对象了。

[![Image 22](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F72lqrcvy9lc8ehbpitd0.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F72lqrcvy9lc8ehbpitd0.png)

虽然**异步**函数隐式返回 Promise 这一点已经很棒了，但 `async` 函数真正的威力要在用上 `await` 关键字之后才显现出来！有了 `await` 关键字，我们可以_挂起_这个异步函数，等待被 `await` 的值返回一个已 resolve 的 Promise。如果我们想拿到这个已 resolve 的 Promise 的值——就像我们之前用 `then()` 回调做的那样——可以把被 `await` 的 Promise 值赋给变量！

所以，我们可以_挂起_一个异步函数？好，很棒，但……这到底是什么意思？

我们来看看运行下面这段代码会发生什么：

[![Image 23: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fe5duygomitj9o455107a.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fe5duygomitj9o455107a.gif)

嗯……这里发生了什么？

---

[![Image 24: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fd27d7xxiekczftjyic4b.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fd27d7xxiekczftjyic4b.gif)

首先，引擎遇到一个 `console.log`。它被弹到调用栈上，随后打印出 `Before function!`。

---

[![Image 25: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F9wqej2269vmntfcuxs9t.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2F9wqej2269vmntfcuxs9t.gif)

然后，我们调用异步函数 `myFunc()`，接着 `myFunc` 的函数体开始运行。在函数体的第一行，我们调用另一个 `console.log`，这次传的字符串是 `In function!`。这个 `console.log` 被加入调用栈，打印出值，然后被弹出。

---

[![Image 26: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Flch6lutxnl88j0durpyh.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Flch6lutxnl88j0durpyh.gif)

函数体继续被执行，带我们来到第二行。终于，我们看到了一个 `await` 关键字！🎉

首先发生的是，被 await 的那个值会被执行：在这个例子里就是函数 `one`。它被弹到调用栈上，最终返回一个已 resolve 的 Promise。当这个 Promise 已 resolve、`one` 返回了一个值之后，引擎就遇到了 `await` 关键字。

当遇到 `await` 关键字时，这个 `async` 函数会被_挂起_。✋🏼 函数体的执行**被暂停**了，而这个异步函数的其余部分会在一个_微任务_里运行，而不是在普通任务里运行！

---

[![Image 27: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fb6l3psgewvtrtmrr60tg.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fb6l3psgewvtrtmrr60tg.gif)

现在异步函数 `myFunc` 因为遇到 `await` 关键字而被挂起，引擎就跳出这个异步函数，继续执行调用该异步函数的那个执行上下文里的代码：在这个例子里就是**全局执行上下文**！🏃🏽‍♀️

---

[![Image 28: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fhlhrtuspjyrstifubdhs.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fhlhrtuspjyrstifubdhs.gif)

终于，全局执行上下文里没有更多任务要运行了！事件循环检查是否有排队的微任务：确实有！在 `one` 的值 resolve 之后，异步的 `myFunc` 函数就被排进了队列。`myFunc` 被重新弹回调用栈，并从之前停下的地方继续运行。

变量 `res` 终于拿到了它的值，也就是 `one` 返回的那个已 resolve 的 Promise 的值！我们用 `res` 的值调用 `console.log`：在这个例子里就是字符串 `One!`。`One!` 被打印到控制台，然后从调用栈弹出！😊

终于，全部完成了！你注意到 `async` 函数和 Promise 的 `then` 有什么不同了吗？`await` 关键字会_挂起_这个 `async` 函数，而如果我们用的是 `then`，Promise 的主体则会继续被执行下去！

---

嗯，信息量确实挺大的！🤯 如果你在处理 Promise 时还是觉得有点招架不住，完全不用担心，我个人觉得这需要经验，才能看出其中的模式，并在写异步 JavaScript 时变得自信。

不过，我希望你在写异步 JavaScript 时可能遇到的「意外」或「不可预测」的行为，现在能稍微讲得通一点了！

一如既往，随时来找我！😊

如果你想进一步了解 Promise 的**状态**（以及 **fates**！），这个 Github 仓库把这些区别讲得非常出色。

---

> 原文：[JavaScript Visualized: Promises & Async/Await](https://dev.to/lydiahallie/javascript-visualized-promises-async-await-5gke)
