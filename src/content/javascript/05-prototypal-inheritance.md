---
description: 可视化解释原型继承：__proto__、原型链与 class 的本质。
date: 2020-01-03
tags:
  - javascript
  - prototype
---

# JavaScript 可视化：原型继承

你有没有想过，为什么我们可以在字符串、数组或对象上使用 `.length`、`.split()`、`.join()` 这样的内置方法？我们从来没有显式定义过它们，那它们是从哪儿来的？先别说「JavaScript 嘛，没人搞得懂，这是魔法 🧚🏻‍♂️」，其实这一切都源于一样东西：_原型继承_（prototypal inheritance）。它相当酷，而且你用它的频率比你意识到的要高得多！

我们经常需要创建许多同一类型的对象。假设我们有一个可以让人浏览狗狗的网站！

每一只狗都需要一个对象来表示它！🐕 与其每次都写一个新对象，不如用一个构造函数（我知道你在想什么，ES6 的 class 我后面会讲！），借助它我们可以用 `new` 关键字创建 Dog 的**实例**（不过这篇文章并不是在解释构造函数，所以我不会花太多篇幅讲它）。

每只狗都有名字、品种、颜色，还有一个负责叫唤的函数！

[![Image 31](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fcaurw7uuk62htpldgtln.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fcaurw7uuk62htpldgtln.png)

当我们创建 `Dog` 构造函数时，我们创建的并不只有它一个对象。我们还自动创建了另一个对象，叫做_原型_（prototype）！默认情况下，这个对象包含一个 _constructor_ 属性，它只是对原始构造函数的一个引用，在这里就是 `Dog`。

[![Image 32](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F9howj4i3zvlgun3svppp.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F9howj4i3zvlgun3svppp.gif)

Dog 构造函数上的 `prototype` 属性是不可枚举的，这意味着当我们尝试访问对象的属性时，它不会显示出来。但它确实一直在那儿！

那……我们为什么会有这个 _property_ 对象呢？首先，我们来创建几只想要展示的狗。为了保持简单，我把它们叫做 `dog1` 和 `dog2`。`dog1` 是 Daisy，一只可爱的黑色拉布拉多！`dog2` 是 Jack，一只无所畏惧的白色杰克罗素梗 😎

[![Image 33](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Flyajz4lade30ci2koirq.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Flyajz4lade30ci2koirq.png)

让我们把 `dog1` 输出到控制台，并展开它的属性！

[![Image 34](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ftt4yfoz8ckmxfofv3f9v.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ftt4yfoz8ckmxfofv3f9v.gif)

我们看到了自己添加的属性，比如 `name`、`breed`、`color` 和 `bark`……可是等等，那个 `__proto__` 属性是什么！它是不可枚举的，也就是说当我们尝试获取对象上的属性时，它通常不会出现。让我们把它展开！😃

[![Image 35](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fdye57pcku5cfaz0er60c.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fdye57pcku5cfaz0er60c.gif)

哇，它看起来和 `Dog.prototype` 对象一模一样！猜猜怎么着：`__proto__` 就是指向 `Dog.prototype` 对象的引用。而这就是**原型继承**的核心所在：构造函数的每个实例都能访问该构造函数的原型！🤯

[![Image 36](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ft6kiav029gl2e0hv1xct.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ft6kiav029gl2e0hv1xct.gif)

那这为什么酷呢？有时候我们会有一些被所有实例共享的属性。比如这里的 `bark` 函数：它对每个实例来说都完全一样，那为什么每创建一只新狗就新建一个函数、每次都白白消耗内存呢？相反，我们可以把它加到 `Dog.prototype` 对象上！🥳

[![Image 37](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F59nlnyqioosaowj09xn8.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F59nlnyqioosaowj09xn8.gif)

每当我们尝试访问实例上的某个属性时，引擎会先在本地查找，看这个属性是否定义在对象自身上。然而，如果找不到我们要访问的属性，引擎就会通过 `__proto__` 属性，**沿着原型链向下查找**！

[![Image 38](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ffabyyjot1s78mttyzzk8.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ffabyyjot1s78mttyzzk8.gif)

现在这还只是一步，但原型链可以包含好几步！如果你一直跟着看，可能已经注意到，在我展开显示 `Dog.prototype` 的 `__proto__` 对象时，漏掉了一个属性。`Dog.prototype` 本身也是一个对象，这意味着它其实是 `Object` 构造函数的一个实例！也就是说，`Dog.prototype` 上也包含一个 `__proto__` 属性，它是指向 `Object.prototype` 的引用！

[![Image 39](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F8vk5w6loliot818f2lcd.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F8vk5w6loliot818f2lcd.gif)

终于，我们得到了答案：所有内置方法都来自原型链！😃

比如 `.toString()` 方法。它定义在 `dog1` 对象本地吗？嗯，不在……它定义在 `dog1.__proto__` 所引用的对象，也就是 `Dog.prototype` 上吗？也不在！它定义在 `Dog.prototype.__proto__` 所引用的对象，也就是 `Object.prototype` 上吗？是的！🙌🏼

[![Image 40](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ffpt5nndkbq5kau0nqeqj.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ffpt5nndkbq5kau0nqeqj.gif)

到目前为止，我们一直用的都是构造函数（`function Dog() { ... }`），这在 JavaScript 里依然有效。不过，ES6 其实为构造函数和原型操作引入了一种更简单的语法：class！

> class 只是构造函数的**语法糖**。一切仍然以相同的方式运行！

我们用 `class` 关键字来写类。一个类有一个 `constructor` 函数，它基本上就是我们在 ES5 语法里写的那个构造函数！而那些我们想加到原型上的属性，则直接定义在类的类体里。

[![Image 41](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fqnbqubcipqjl5pb3i8ds.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fqnbqubcipqjl5pb3i8ds.gif)

class 的另一个很棒之处是，我们可以轻松地**继承（extend）**其他类。

假设我们想展示好几只同一品种的狗，也就是吉娃娃！吉娃娃（不知怎么的…… 😐）也还是狗。为了保持例子简单，我现在只给 Dog 类传 `name` 属性，而不是 `name`、`breed` 和 `color`。但这些吉娃娃还能做点特别的事：它们的叫声比较小。除了 `Woof!`，吉娃娃还可以说 `Small woof!` 🐕

在继承出来的类里，我们可以用 `super` 关键字访问父类的构造函数。父类构造函数所期望的参数，我们需要传给 `super`：在这里就是 `name`。

[![Image 42](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ftx25dar3duqo0z2bpfam.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Ftx25dar3duqo0z2bpfam.png)

`myPet` 既能访问 `Chihuahua.prototype`，也能访问 `Dog.prototype`（并且自动还能访问 `Object.prototype`，因为 `Dog.prototype` 本身就是一个对象）。

[![Image 43](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fqija16dju8t5j1ksy0ps.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fqija16dju8t5j1ksy0ps.gif)

由于 `Chihuahua.prototype` 上有 `smallBark` 函数，`Dog.prototype` 上有 `bark` 函数，我们就能在 `myPet` 上同时访问 `smallBark` 和 `bark`！

如你所想，原型链不会一直无限延伸下去。最终会有一个对象的原型等于 `null`：在这里就是 `Object.prototype` 对象！如果我们尝试访问的属性在本地和原型链上都找不到，那么就会返回 `undefined`。

[![Image 44](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F1905zxijp45soy0jzle2.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F1905zxijp45soy0jzle2.gif)

---

虽然我这里都是用构造函数和 class 来解释的，但给对象添加原型的另一种方式是使用 `Object.create` 方法。用这个方法，我们可以创建一个新对象，并精确指定这个对象的原型应该是什么！💪🏼

具体做法是：把一个_已存在的对象_作为参数传给 `Object.create` 方法。那个对象就是我们创建出的新对象的原型！

[![Image 45](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fkbwwsn1fd4gngd05tm9a.png)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2Fkbwwsn1fd4gngd05tm9a.png)

让我们把刚创建的 `me` 对象输出看看。

[![Image 46](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F6zzt8zpy85gtitxmpwi9.gif)](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fthepracticaldev.s3.amazonaws.com%2Fi%2F6zzt8zpy85gtitxmpwi9.gif)

我们没有给 `me` 对象添加任何属性，它只包含那个不可枚举的 `__proto__` 属性！`__proto__` 属性持有对我们指定为原型的那个对象的引用：也就是拥有 `name` 和 `age` 属性的 `person` 对象。由于 `person` 对象本身也是一个对象，所以 `person` 对象上的 `__proto__` 属性值是 `Object.prototype`（不过为了读起来更轻松，我在 gif 里没有展开那个属性！）。

---

希望你现在理解了，为什么原型继承在 JavaScript 这个美妙的世界里是如此重要的一个特性！如果有疑问，随时来找我！😊

✨ [Twitter](https://www.twitter.com/lydiahallie)👩🏽‍💻 [Instagram](https://www.instagram.com/theavocoder)💻 [GitHub](https://www.github.com/lydiahallie)💡 [LinkedIn](https://www.linkedin.com/in/lydia-hallie)📷 [YouTube](https://www.youtube.com/channel/UC4EWKIKdKiDtAscQ9BIXwUw)💌 [Email](mailto:lydiahallie.dev@gmail.com%22)

---

> 原文：[JavaScript Visualized: Prototypal Inheritance](https://dev.to/lydiahallie/javascript-visualized-prototypal-inheritance-47co)
