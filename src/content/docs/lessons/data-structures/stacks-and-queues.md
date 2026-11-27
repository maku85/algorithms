---
title: Stacks and queues
description: Last in first out, first in first out, how to build both in JavaScript, and the monotonic stack.
sidebar:
  order: 3
---

## What and why

Both hold items waiting to be processed. The difference is **which one comes out first**:

- **Stack**: the last item added comes out first (LIFO, *last in, first out*). Like a pile of plates. Used for undo, for matching brackets, and by the runtime itself for function calls ([the call stack](../../basics/recursion/)).
- **Queue**: the first item added comes out first (FIFO, *first in, first out*). Like a line at a counter. Used for tasks in order and for BFS, the visit of a graph level by level.

Both must add and remove in O(1). With JavaScript arrays that is easy for a stack and needs a small trick for a queue.

## Minimal example

A stack is an array used only with `push` and `pop`, both O(1). The classic problem: are the brackets balanced?

```ts
const opening = new Map([[')', '('], [']', '['], ['}', '{']]);

function isBalanced(text: string): boolean {
  const open: string[] = [];
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      open.push(char);
    } else if (opening.has(char)) {
      if (open.pop() !== opening.get(char)) return false; // wrong or missing opener
    }
  }
  return open.length === 0; // nothing left open
}

console.log(isBalanced('{a[b](c)}')); // true
console.log(isBalanced('(]'));        // false
console.log(isBalanced('(('));        // false
```

The last bracket opened is the first that must be closed: that is exactly LIFO.

## A queue without `shift`

`shift()` is O(n), because it moves every element (see [Big-O](../../basics/big-o/), exercise 3). A queue keeps an index to the first item instead:

```ts
class Queue<T> {
  #items: T[] = [];
  #head = 0; // index of the next item to come out

  enqueue(item: T): void {
    this.#items.push(item);
  }

  dequeue(): T | undefined {
    if (this.#head === this.#items.length) return undefined;
    const item = this.#items[this.#head];
    this.#head++;
    return item;
  }

  get size(): number {
    return this.#items.length - this.#head;
  }
}

const tasks = new Queue<string>();
tasks.enqueue('wash');
tasks.enqueue('dry');
tasks.enqueue('fold');
console.log(tasks.dequeue(), tasks.dequeue()); // wash dry
console.log(tasks.size);                       // 1
```

The items already taken out stay in the array. For an interview or a short task this is fine; a queue that runs for hours would cut off the read part from time to time. A structure that adds and removes at **both** ends is a *deque* (double-ended queue): JavaScript has none built in, and you rarely need one.

## Common mistakes

- **`shift()` in a loop.** It turns an O(n) algorithm into O(n²). Use an index, or the class above.
- **`pop()` on an empty stack.** It returns `undefined`, without errors. In `isBalanced`, that is what makes `')'` alone return `false`: make sure your code handles it on purpose, not by luck.
- **Forgetting the end check.** After the loop, a stack that is not empty often means "something was never closed".
- **Choosing the wrong one.** "The most recent" means stack. "In order of arrival" means queue.

## Exercises

### 1. Backspace (easy)

In the text typed by a user, `#` means "backspace": it deletes the previous character, if there is one. Write `applyBackspaces(text)`. `"ab#c"` → `"ac"`, `"a##b"` → `"b"`.

<details>
<summary>Solution</summary>

```ts
function applyBackspaces(text: string): string {
  const typed: string[] = [];
  for (const char of text) {
    if (char === '#') typed.pop(); // pop on an empty stack does nothing
    else typed.push(char);
  }
  return typed.join('');
}

console.log(applyBackspaces('ab#c')); // ac
console.log(applyBackspaces('a##b')); // b
```

**How to recognize it:** an action that cancels **the most recent** one. **Complexity:** O(n) time, O(n) space.

</details>

### 2. Calculator without brackets (medium)

In postfix notation, the operator comes after its two numbers: `"3 4 + 2 *"` means `(3 + 4) * 2`. It needs no brackets. Write `evaluatePostfix(expression)` with `+`, `-` and `*`, tokens separated by spaces.

<details>
<summary>Solution</summary>

```ts
function evaluatePostfix(expression: string): number {
  const numbers: number[] = [];
  for (const token of expression.split(' ')) {
    if (token === '+' || token === '-' || token === '*') {
      const right = numbers.pop()!; // the last number pushed is the right operand
      const left = numbers.pop()!;
      if (token === '+') numbers.push(left + right);
      else if (token === '-') numbers.push(left - right);
      else numbers.push(left * right);
    } else {
      numbers.push(Number(token));
    }
  }
  return numbers[0];
}

console.log(evaluatePostfix('3 4 + 2 *')); // 14
console.log(evaluatePostfix('10 2 3 * -')); // 4
```

Watch the order: the first `pop` gives the **right** operand. With `-`, swapping them changes the result.

**How to recognize it:** each operation uses the most recent results. **Complexity:** O(n) time, O(n) space. A real calculator would also check for invalid input (too few numbers, unknown tokens).

</details>

### 3. Days until a warmer day (medium)

`temps[i]` is the temperature of day `i`. For each day, how many days do you have to wait for a warmer one? Write 0 if it never comes. `[20, 22, 21, 19, 25, 18]` → `[1, 3, 2, 1, 0, 0]`. Do it in O(n).

<details>
<summary>Solution</summary>

Keep a stack of the days still **waiting** for a warmer day. Their temperatures go down from bottom to top: this is a **monotonic stack**. Each new day answers all the waiting days that are colder than it.

```ts
function daysUntilWarmer(temps: number[]): number[] {
  const answer = new Array<number>(temps.length).fill(0);
  const waiting: number[] = []; // indices of days without an answer yet
  for (let today = 0; today < temps.length; today++) {
    while (waiting.length > 0 && temps[waiting[waiting.length - 1]] < temps[today]) {
      const day = waiting.pop()!;
      answer[day] = today - day;
    }
    waiting.push(today);
  }
  return answer;
}

console.log(daysUntilWarmer([20, 22, 21, 19, 25, 18])); // [ 1, 3, 2, 1, 0, 0 ]
```

As in the last exercise of [Hash maps and sets](../hash-maps-and-sets/), the `while` inside the `for` does not make it O(n²): each day is pushed once and popped at most once.

**How to recognize it:** "the next greater (or smaller) element" for every position. Two nested loops give O(n²); the monotonic stack gives O(n). **Complexity:** O(n) time, O(n) space.

</details>

## Further reading

- [Recursion and divide and conquer](../../basics/recursion/)
- [MDN: Private properties](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties): the `#items` syntax
- [Visualgo: linked list, stack, queue](https://visualgo.net/en/list)
