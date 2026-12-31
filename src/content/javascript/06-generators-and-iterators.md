---
description: 可视化解释迭代器与生成器：迭代协议、yield 与执行暂停。
date: 2020-01-16
tags:
  - javascript
  - generators
  - iterator
---

# JavaScript 可视化：生成器与迭代器

ES6 引入了一个很酷的东西，叫做**生成器函数**（generator functions）🎉 每次我问别人生成器函数的事，得到的回答基本上都是：「我见过一次，看晕了，之后再也没看过」「哦天啊不要，我读了好多关于生成器函数的博客文章，还是搞不懂」「我懂是懂，但谁会真的去用它啊」🤔 或者，那也许只是我和我自己的对话，因为很长一段时间里我就是这么想的！但它们其实相当酷。

那么，**生成器函数**到底是什么？我们先来看一个普通的、老派的函数 👵🏼

[![Image 15](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F2ta7m1vxju6j1dzg7t7c.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F2ta7m1vxju6j1dzg7t7c.png)

对，它没有任何特别之处！它只是一个把某个值打印 4 次的普通函数。让我们调用它！

[![Image 16: Alt Text](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Funsiscmakhlgxl4dcji7.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Funsiscmakhlgxl4dcji7.gif)

「可是 Lydia，你为什么让我看这么个普通无聊的函数，白白浪费我 5 秒人生」——这是个好问题。普通函数遵循一种叫做**运行到完成**（run-to-completion）的模型：当我们调用一个函数时，它总会一直运行到结束为止（嗯，除非中途某处出了错）。我们没法随心所欲地把函数在半空中_暂停_。

接下来是精彩的部分：生成器函数不遵循**运行到完成**模型！🤯 这是不是意味着我们能在生成器函数执行到一半时随便暂停它？嗯，算是吧！我们来看看生成器函数到底是什么，以及能怎么用它们。

我们在 `function` 关键字后面写一个星号 `*`，就创建了一个生成器函数。

[![Image 17](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F7j9pxfpvmecip71ldjwg.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F7j9pxfpvmecip71ldjwg.png)

但要使用生成器函数，光是这样还不够！生成器函数的运作方式其实和普通函数完全不同：

- 调用生成器函数会返回一个**生成器对象**（generator object），它本身就是一个迭代器。
- 我们可以在生成器函数里用 `yield` 关键字来「暂停」执行。

但这到底是什么意思！？

我们先来看第一条：_调用生成器函数会返回一个**生成器对象**_。当我们调用普通函数时，函数体会被执行，最终返回一个值。然而当我们调用生成器函数时，返回的是一个**生成器对象**！我们把这个返回值打印出来看看长什么样。

[![Image 18](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Flyuivuuepy1hzpok8rc5.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Flyuivuuepy1hzpok8rc5.gif)  
现在我能听到你内心的尖叫（或者已经喊出来了 🙃），因为这坨东西看起来有点让人招架不住。不过别担心，这里打印出来的属性我们其实一个都不用碰。那生成器对象到底有什么用呢？

我们得先退一小步，回答普通函数和生成器函数之间的第二个区别：_我们可以在生成器函数里用 `yield` 关键字来「暂停」执行_。

用生成器函数，我们可以写出这样的代码（`genFunc` 是 `generatorFunction` 的简写）：  
[![Image 19](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F1qo0upq0meh6gj2gs08o.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F1qo0upq0meh6gj2gs08o.png)  
那个 `yield` 关键字在那儿干什么？当生成器的执行遇到 `yield` 关键字时，就会被「暂停」。最棒的是，下次我们运行这个函数时，它会记得上次暂停的位置，并从那里继续往下跑！😃 这里发生的事情基本上是这样的（别担心，后面会有动画）：

1.  第一次运行时，它在第一行「暂停」，并 _yield_ 出字符串值 `'✨'`
2.  第二次运行时，它从上一个 `yield` 关键字所在的那一行开始，一路往下运行到第二个 `yield` 关键字，并 _yield_ 出值 `'💕'`。
3.  第三次运行时，它仍然从上一个 yield 关键字所在的那一行开始，一路往下运行，直到遇到 `return` 关键字，并 _返回_ 值 `'Done!'`。

但是……我们之前明明看到调用生成器函数返回的是一个生成器对象，那要怎么调用这个函数呢？🤔 这就是生成器对象派上用场的地方！

生成器对象（在原型链上）包含一个 `next` 方法。我们要用这个方法来迭代生成器对象。不过，为了记住它 yield 出某个值之后停在哪里这个状态，我们需要把生成器对象赋给一个变量。我把它叫做 `genObj`，是 `generatorObject` 的简写。

[![Image 20](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fy54clkzwbc9oemzgybh5.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fy54clkzwbc9oemzgybh5.gif)

没错，就是我们之前看到的那个看起来很吓人的对象。我们来看看在 `genObj` 生成器对象上调用 `next` 方法会发生什么！

[![Image 21](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fryzc9gpzw4x5f0eqhzad.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fryzc9gpzw4x5f0eqhzad.gif)

生成器一直运行，直到遇到第一个 `yield` 关键字，它恰好就在第一行！它 _yield_ 出了一个对象，其中包含一个 `value` 属性和一个 `done` 属性。

```{

 value: ... , done: ... }

```

`value` 属性就等于我们 yield 出来的那个值。
`done` 属性是一个布尔值，只有当生成器函数 _*返回*_ 了一个值（而不是 yield！😊）之后，它才会被置为 `true`。

我们停止了对生成器的迭代，于是它看起来就像是函数只是暂停了一下！这多酷啊。让我们再调用一次 `next` 方法！😃

<img src="https://thepracticaldev.s3.amazonaws.com/i/e7hz87c6xtd31qjx19va.gif" />

首先，我们把字符串 `First log!` 打印到了控制台。这既不是 `yield` 也不是 `return` 关键字，所以它继续往下走！然后，它遇到了一个值为 `'💕'` 的 `yield` 关键字。于是 _yield_ 出一个对象，它的 `value` 属性是 `'💕'`，另外还有一个 `done` 属性。`done` 属性的值是 `false`，因为我们还没有从生成器里 _返回_ 过。

快到了！我们最后一次调用 `next`。

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/33epxsx8znmhm0qojsuu.gif)

我们把字符串 `Second log!` 打印到了控制台。然后，它遇到了值为 `'Done!'` 的 `return` 关键字。于是返回一个对象，它的 `value` 属性为 `'Done!'`。这次我们真的 _返回_ 了，所以 `done` 的值被置为 `true`！

`done` 属性其实非常重要。**一个生成器对象只能被迭代_一次_。** 什么？！那当我们再次调用 `next` 方法时会发生什么？

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/wooo83by4eh12akmg5wb.gif)

它只会永远返回 `undefined`。如果你想再迭代一次，那就重新创建一个新的生成器对象就好了！

---

正如我们刚才看到的，生成器函数返回一个迭代器（也就是那个生成器对象）。但……等等，_迭代器_？这是不是说我们可以在返回的对象上用 `for of` 循环和展开运算符？必须可以！🤩

我们试着用 `[... ]` 语法把 yield 出来的值展开到一个数组里。

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/xgk99j592vbx3qirw5or.gif)

或者用 `for of` 循环试试？！

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/98k242jz3bqorkjhukwl.gif)

天哪，太多种可能了！

但一个迭代器凭什么算是迭代器？因为我们同样能把 `for-of` 循环和展开语法用在数组、字符串、map 和 set 上。这其实是因为它们实现了_迭代协议_（iterator protocol）：`[Symbol.iterator]`。假设我们有下面这些值（名字起得非常一目了然 lol 💁🏼‍♀️）：
<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/hs2sf1oj537c56yaej1h.png" />

`array`、`string` 和 `generatorObject` 都是迭代器！我们来看看它们 `[Symbol.iterator]` 属性的值。

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/a7inxsrvrp8ykg3xw6zu.gif)

那对于那些不可迭代的值，它们的 `[Symbol.iterator]` 又是什么呢？

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/tpuzuy58g8m7grxvqw8x.gif)

对，它根本就不存在。那么……我们能不能手动加上 `[Symbol.iterator]` 属性，把不可迭代的东西变成可迭代的？可以，我们能做到！😃

`[Symbol.iterator]` 必须返回一个迭代器，其中包含一个 `next` 方法，它返回的对象就和我们前面看到的一样：`{ value: '...', done: false/true }`。

为了简单起见（懒人如我喜欢这么干），我们可以干脆把 `[Symbol.iterator]` 的值设成一个生成器函数，因为它默认就会返回一个迭代器。我们让这个对象变得可迭代，并让 yield 出来的值是整个对象：
<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/oysyy7v71o2q9q9mrcsx.png" />

现在看看我们对 `object` 对象使用展开语法或者 for-of 循环会发生什么！

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/pw2qq1tkfbp8zccuecac.gif)

或者我们其实只想要对象的键。「哦这很简单，我们 yield `Object.keys(this)` 而不是 `this` 就行了」！
<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/ankit4dn67unnwzfkv9y.png" />

嗯，我们试试看。

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/75kf40lqcqrudzqgkeb7.gif)

哎呀。`Object.keys(this)` 是一个数组，所以 yield 出来的值就是一个数组。然后我们把这个 yield 出来的数组展开进另一个数组，结果得到一个嵌套数组。这不是我们想要的，我们只想把每个键单独 yield 出来！

好消息！🥳 我们可以用 `yield*` 关键字（也就是带星号的 `yield`）在生成器里逐个 yield 来自其他迭代器的值！假设我们有一个生成器函数，它先 yield 一个牛油果，然后我们想逐个 yield 另一个迭代器（这里是一个数组）里的值。用 `yield*` 关键字就能做到。这样我们就_委托_给了另一个生成器！

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/jtyn5s5o3vdhjkbwwyb0.gif)

被委托的生成器里的每个值都会被 yield 出来，之后它才继续迭代 `genObj` 迭代器。

这正是我们想逐个拿到所有对象键所需要的做法！

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/btr4ytbb04c44qfs96v2.gif)

---

生成器函数的另一个用途是，我们可以（某种程度上）把它们当作观察者函数来用。生成器可以等待传入的数据，只有在那份数据被传进来之后，它才会处理它。举个例子：
<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/fts36exs5chxacikjeo3.png" />

这里一个很大的区别是，我们不再像前面那些例子里那样只写 `yield [value]`。相反，我们给一个叫 `second` 的变量赋值，同时 yield 出字符串 `First!`。这就是第一次调用 `next` 方法时会被 yield 出来的值。

我们来看看第一次在这个可迭代对象上调用 `next` 方法时会发生什么。

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/ob5a4yi79it9q2ben137.gif)

它遇到了第一行的 `yield`，并 yield 出值 `First!`。那么，变量 `second` 的值是什么呢？

它其实就是我们_下一次调用 `next` 方法时_传给它的值！这一次，我们传入字符串 `'I like JavaScript'`。

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/l1840pp2k9h9bgpt1geo.gif)

这里有一点很重要：第一次调用 `next` 方法时还没有记录任何输入。我们只是通过第一次调用把观察者启动起来。生成器会等待我们的输入，然后才继续往下走，并可能处理我们传给 `next` 方法的值。

---

那么，你到底为什么会想用生成器函数呢？

生成器最大的优势之一是它们**惰性求值**（lazily evaluated）。这意味着调用 `next` 方法之后返回的值，只有在我们明确要求时才会被计算出来！普通函数没有这个特性：所有值都会提前为你生成好，以备你将来某天用得上。

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/7b24mkp7io3gmnn8pzwa.gif)

还有几个其他用例，但我个人喜欢用它来在迭代大数据集时获得多得多的控制力！

想象我们有一个读书俱乐部列表！📚 为了让这个例子保持简短、不变成一大坨代码，每个读书俱乐部只有一个成员。这个成员正在读好几本书，这些书用一个 `books` 数组来表示！

<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/8opapd1iddlgj1ljixje.png" />

现在，我们要找一本 id 为 `ey812` 的书。为了找到它，我们大可以用嵌套 for 循环或者 `forEach` 辅助方法，但那意味着即使已经找到了我们要找的那个成员，我们还是会继续把数据迭代完！

生成器棒就棒在：除非我们告诉它继续，否则它不会一直跑下去。这意味着我们可以对每个返回的项做判断，如果它正是我们要找的，就干脆不再调用 `next`！我们来看看这会长什么样。

首先，我们来创建一个生成器，遍历每个团队成员的 `books` 数组。我们把成员的 `book` 数组传给这个函数，遍历这个数组，并把每本书 yield 出来！

<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/vokf28crwuvbmksd57m5.png" />

完美！现在我们得再做一个生成器，用来遍历 `clubMembers` 数组。我们其实并不关心俱乐部成员本身，我们只需要遍历他们的书。在 `iterateMembers` 生成器里，我们委托 `iterateBooks` 迭代器，这样就能只 yield 他们的书！

<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/fy8mxxjj0uvs6rarm6mi.png" />

就快好了！最后一步是遍历读书俱乐部。和前一个例子一样，我们并不真的关心读书俱乐部本身，我们只关心俱乐部成员（尤其是他们的书）。我们委托 `iterateClubMembers` 迭代器，并把 `clubMembers` 数组传给它。

<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/x1lor0omqw9t5k2kq4iv.png" />

为了把这一整套都迭代起来，我们需要把 `bookClub` 数组传给 `iterateBookClubs` 生成器，从而得到那个可迭代的生成器对象。我先把这个生成器对象叫做 `it`，取自 iterator。

<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/omg23omwi8a1d7nn1it3.png" />

我们调用 `next` 方法，直到拿到 id 为 `ey812` 的那本书。

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/72ghm4ev6el3no9esk1l.gif)

不错！我们不必把所有数据都迭代一遍就拿到了想找的那本书。相反，我们是按需查找数据的！当然，每次都手动调用 `next` 方法不太高效……所以我们干脆写一个函数！

我们给这个函数传一个 `id`，也就是我们要找的那本书的 id。如果 `value.id` 正是我们要找的 id，那就直接返回整个 `value`（那个书对象）。否则，如果 `id` 不对，就再次调用 `next`！  
<img width="500" src="https://thepracticaldev.s3.amazonaws.com/i/hxyeemfr3q8pqqotk51j.png" />

![Alt Text](https://thepracticaldev.s3.amazonaws.com/i/x1zh0ygt5yfq5vb2f5at.gif)

当然，这里的数据集非常非常小。但想象一下我们有海量的数据，或者有一个不断传入的流，我们只想从中解析出某一个值。通常情况下，我们得等整个数据集都准备好才能开始解析。而有了生成器函数，我们可以只要求一小块数据、检查这块数据，而且值是只在我们调用 `next` 方法时才生成的！

---

如果你现在还处在「这到底是在发生什么」的状态，别担心，生成器函数在你亲自用过、并且有了靠谱的用例之前确实挺让人迷糊的！希望现在有些术语清楚了一点，一如既往：如果有任何问题，随时来找我！😃

<table>
  <tr>
 <td>✨ <a href="https://www.twitter.com/lydiahallie">Twitter</a></td>
<td>👩🏽‍💻 <a href="https://www.instagram.com/theavocoder">Instagram</a></td>
<td>💻 <a href="https://www.github.com/lydiahallie">GitHub</a></td>
<td>💡 <a href="https://www.linkedin.com/in/lydia-hallie">LinkedIn</a></td>
<td>📷 <a href="https://www.youtube.com/channel/UC4EWKIKdKiDtAscQ9BIXwUw">YouTube</a></td>
<td>💌 <a href=mailto:lydiahallie.dev@gmail.com">Email</a></td>

</tr>
</table>
```

---

> 原文：[JavaScript Visualized: Generators and Iterators](https://dev.to/lydiahallie/javascript-visualized-generators-and-iterators-e36)
