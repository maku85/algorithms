---
title: Recursion and divide and conquer
description: Functions that call themselves, the call stack, and how splitting a problem in half gives merge sort.
sidebar:
  order: 2
---

## What and why

A **recursive** function solves a problem by calling itself on a smaller version of the same problem. It needs two parts:

- a **base case**: an input so small that the answer is obvious, with no further call;
- a **recursive case**: reduce the input, call itself, and use the result.

Recursion is the natural tool for data shaped like a tree (folders, nested comments, JSON) and for **divide and conquer**: split the problem, solve the parts, combine. Trees, DFS and backtracking, later in these lessons, are all built on it.

## Minimal example

```ts
// Sum of the numbers from 1 to n.
function sumTo(n: number): number {
  if (n === 0) return 0;     // base case
  return n + sumTo(n - 1);   // recursive case: a smaller problem
}

console.log(sumTo(4)); // 10

// Sum of a list that can contain other lists, at any depth.
type Nested = number | Nested[];

function deepSum(value: Nested): number {
  if (typeof value === 'number') return value; // base case
  let total = 0;
  for (const item of value) total += deepSum(item);
  return total;
}

console.log(deepSum([1, [2, 3], [[4], 5]])); // 15
```

`sumTo` could be a simple loop, and in real code it should be. `deepSum` is where recursion shines: with a loop you would not know how many levels to go down.

## The call stack

Each call waits for the one it started. The runtime keeps the waiting calls on the **call stack**:

```txt
sumTo(3)                waits for sumTo(2)
  sumTo(2)              waits for sumTo(1)
    sumTo(1)            waits for sumTo(0)
      sumTo(0) = 0      base case: the stack starts to unwind
    sumTo(1) = 1 + 0 = 1
  sumTo(2) = 2 + 1 = 3
sumTo(3) = 3 + 3 = 6
```

Two consequences:

- **The stack costs memory.** A recursion that goes `d` levels deep uses O(d) space, even if it creates no arrays. In an interview, count it.
- **The stack has a limit.** In Node it is around ten thousand levels for a simple function. Past it, the program crashes:

```ts
try {
  sumTo(1_000_000);
} catch (error) {
  console.log((error as Error).name); // RangeError
}
```

So a recursion that goes one level deeper **for each item** of a big input is a bad idea: use a loop. A recursion that goes deeper by **halving**, like the one below, never gets close to the limit.

## Divide and conquer: merge sort

To sort an array: split it in two halves, sort each half (recursively), then **merge** the two sorted halves.

```ts
function mergeSort(items: number[]): number[] {
  if (items.length <= 1) return items; // already sorted
  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle));
  const right = mergeSort(items.slice(middle));
  return merge(left, right);
}

// Two sorted arrays → one sorted array, always taking the smaller head.
function merge(left: number[], right: number[]): number[] {
  const result: number[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return result.concat(left.slice(i), right.slice(j));
}

console.log(mergeSort([5, 2, 9, 1, 5, 6])); // [ 1, 2, 5, 5, 6, 9 ]
```

Why O(n log n)? Halving gives about log₂ n levels of calls. On each level, the merges together touch all n items once. So: n work per level × log n levels. It also uses O(n) extra space for the new arrays.

In real code, use `items.sort((a, b) => a - b)`. Merge sort is here because the idea (split, solve, combine) comes back in binary search, in trees and in many interview problems.

## The cost of a recursion

Complexity = **number of calls × work per call**. Usually easy, but watch the functions that call themselves **twice**:

```ts
let fibCalls = 0;

function fib(n: number): number {
  fibCalls++;
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}

console.log(fib(20), fibCalls); // 6765 21891
```

To compute the 20th Fibonacci number, it makes 21,891 calls, because it computes the same values over and over. The calls roughly double for each step of `n`: O(2ⁿ). Remembering the results already computed brings it down to O(n): that is [dynamic programming](../../patterns/dynamic-programming-1d/).

## Common mistakes

- **No base case, or one never reached.** `sumTo(-1)` above never hits `n === 0` and overflows the stack. Make sure every call moves toward the base case.
- **Recomputing the same subproblem.** Two recursive calls with overlapping inputs, like `fib`, are a warning sign for O(2ⁿ).
- **Slicing at every step when you do not need it.** `isPalindrome(s.slice(1, -1))` copies the string at every call: O(n) per call, O(n²) in total. Pass indices instead (exercise 1). In merge sort the slices are fine, because each level already does O(n) work.
- **Recursion where a loop is clearer.** Walking a flat list or counting to n: use a loop. Recursion is for trees, nesting, and splitting in halves.

## Exercises

### 1. Palindrome with indices (easy)

Write `isPalindrome(text)` with a recursive helper that receives the string and two indices, `left` and `right`, without creating new strings. `"level"` is a palindrome, `"levels"` is not.

<details>
<summary>Solution</summary>

```ts
function isPalindrome(text: string): boolean {
  return checkRange(text, 0, text.length - 1);
}

function checkRange(text: string, left: number, right: number): boolean {
  if (left >= right) return true;                 // 0 or 1 characters left
  if (text[left] !== text[right]) return false;
  return checkRange(text, left + 1, right - 1);
}

console.log(isPalindrome('level'));  // true
console.log(isPalindrome('levels')); // false
console.log(isPalindrome(''));       // true
```

**How to recognize it:** a problem on a range that shrinks from both ends. Moving indices instead of slicing keeps each step O(1). **Complexity:** O(n) time, O(n) space for the stack (a loop with two indices would use O(1): in real code, prefer it).

</details>

### 2. Fast power (medium)

`power(base, exp)` with a loop does `exp` multiplications: O(exp). Write a recursive version in O(log exp), using the fact that `base¹⁰ = (base⁵)²`. `exp` is a whole number ≥ 0.

<details>
<summary>Solution</summary>

```ts
function power(base: number, exp: number): number {
  if (exp === 0) return 1;
  const half = power(base, Math.floor(exp / 2)); // computed once, used twice
  return exp % 2 === 0 ? half * half : half * half * base;
}

console.log(power(2, 10)); // 1024
console.log(power(3, 5));  // 243
console.log(power(7, 0));  // 1
```

The trick is to compute `half` **once**. Writing `power(base, exp / 2) * power(base, exp / 2)` makes two calls per level and brings it back to O(exp).

**How to recognize it:** the problem of size n can be built from the answer for size n/2. Halving → O(log n). **Complexity:** O(log exp) time, O(log exp) stack space.

</details>

### 3. How deep is the tree (medium)

A folder contains other folders. Write `maxDepth(folder)`: a folder with no children has depth 1.

```ts
type Folder = { name: string; children: Folder[] };

const home: Folder = {
  name: 'home',
  children: [
    { name: 'docs', children: [{ name: '2025', children: [] }] },
    { name: 'photos', children: [] },
  ],
};
```

<details>
<summary>Solution</summary>

```ts
function maxDepth(folder: Folder): number {
  let deepestChild = 0;
  for (const child of folder.children) {
    deepestChild = Math.max(deepestChild, maxDepth(child));
  }
  return 1 + deepestChild;
}

console.log(maxDepth(home));                             // 3
console.log(maxDepth({ name: 'empty', children: [] })); // 1
```

The base case is hidden in the loop: with no children, the loop does nothing and the function returns 1.

**How to recognize it:** tree-shaped data, and an answer for a node that you can build from the answers of its children. This is the shape of most tree problems. **Complexity:** O(n) time, where n is the number of folders; O(h) stack space, where h is the depth.

</details>

## Further reading

- [Big-O notation](../big-o/)
- [MDN: Recursion](https://developer.mozilla.org/en-US/docs/Glossary/Recursion)
- [Visualgo: sorting](https://visualgo.net/en/sorting): watch merge sort step by step
