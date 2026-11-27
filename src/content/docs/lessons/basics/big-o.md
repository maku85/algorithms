---
title: Big-O notation
description: How to describe the cost of an algorithm as the input grows, and how to read it from the code.
sidebar:
  order: 1
---

## What and why

Two functions can give the same answer and still be very different: one finishes instantly, the other freezes with a large input. **Big-O** describes how the work grows when the input grows. It ignores the details (the computer, the language, small constants) and keeps only the shape of the growth.

In an interview you will always be asked "what is the complexity of your solution?". It is also the tool to choose between two solutions **before** writing them.

## Minimal example

Does an array contain the same number twice? Two solutions:

```ts
// Compare every pair: two nested loops over the array.
function hasDuplicateSlow(items: number[]): boolean {
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (items[i] === items[j]) return true;
    }
  }
  return false;
}

// Remember what we have seen: one loop, and a Set to look things up.
function hasDuplicateFast(items: number[]): boolean {
  const seen = new Set<number>();
  for (const item of items) {
    if (seen.has(item)) return true;
    seen.add(item);
  }
  return false;
}

console.log(hasDuplicateSlow([3, 1, 4, 1])); // true
console.log(hasDuplicateFast([3, 1, 4, 1])); // true
console.log(hasDuplicateFast([2, 7, 5]));    // false
```

The answers are the same. The work is not. Let's count the comparisons each one makes in the worst case (no duplicates, so they check everything):

```ts
function countPairComparisons(n: number): number {
  let count = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) count++;
  }
  return count;
}

for (const n of [10, 100, 1000]) {
  console.log(n, countPairComparisons(n));
}
// expected output:
// 10 45
// 100 4950
// 1000 499500
```

The fast version does one lookup per item: 10, 100, 1000. With 10 times more items, it does 10 times more work: that is **O(n)**, linear. The slow one does about 100 times more work: that is **O(n²)**, quadratic. With a million items, the difference is a few milliseconds against many minutes.

## The classes you will meet

`n` is the size of the input. From fastest to slowest:

| Big-O | Name | Typical code | Steps for n = 1,000,000 |
|---|---|---|---|
| O(1) | constant | `map.get(key)`, `items[i]` | 1 |
| O(log n) | logarithmic | halve the problem each step (binary search) | about 20 |
| O(n) | linear | one loop over the input | 1,000,000 |
| O(n log n) | linearithmic | `items.sort()` | about 20,000,000 |
| O(n²) | quadratic | two nested loops over the input | 1,000,000,000,000 |
| O(2ⁿ) | exponential | try every subset | impossible |

A rough rule for interviews: a computer does on the order of 100 million simple steps per second. So with n = 100,000, O(n log n) is fine and O(n²) is too slow. Use the limits in the problem text as a hint of the complexity they expect.

## How to read it from the code

- **Sequential steps add up, then keep the biggest.** A loop over `n` followed by another loop over `n` is O(n + n) = O(n).
- **Nested loops multiply.** A loop over `n` inside a loop over `n` is O(n²). A loop over `m` inside a loop over `n` is O(n · m): do not call it O(n²) if the two inputs are different.
- **Drop constants and smaller terms.** O(2n + 5) is O(n). O(n² + n) is O(n²). Big-O is about the shape, not the exact count.
- **Halving means log.** If each step throws away half of what is left, the steps are about log₂ n.
- **Usually you give the worst case.** `hasDuplicateFast` may stop at the second item, but its complexity is O(n).

## Space complexity

Memory counts too, with the same notation. `hasDuplicateSlow` uses O(1) extra space (just two counters); `hasDuplicateFast` uses O(n) for the Set. This is the most common trade-off: **spend memory to save time**. In an interview, say both: "O(n) time, O(n) space".

## Common mistakes

- **Hidden loops.** `items.includes(x)`, `indexOf`, `filter`, `slice` and the spread `[...items]` all walk the array: O(n) each. Inside a loop they turn O(n) into O(n²) without any visible nested `for`.
- **`shift()` in a loop.** Removing the first element moves all the others: O(n) per call. Use an index that moves forward instead (see exercise 3).
- **Forgetting the sort.** If your solution starts with `sort()`, it is at least O(n log n), even if the rest is O(n).
- **Treating `Map` and `Set` as magic.** Their lookups are O(1) on average, which is what you say in an interview. They still cost memory.
- **Optimizing too early.** For 50 items, the clear O(n²) solution is fine. Big-O matters when the input can grow.

## Exercises

### 1. Read the complexity (easy)

What is the time complexity of each function? Answer before opening the solution.

```ts
function sumAndMax(values: number[]): [number, number] {
  let total = 0;
  for (const v of values) total += v;
  let max = -Infinity;
  for (const v of values) max = Math.max(max, v);
  return [total, max];
}

function printGrid(rows: number, cols: number): void {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // draw cell r, c
    }
  }
}

function countHalvings(n: number): number {
  let steps = 0;
  while (n > 1) {
    n = Math.floor(n / 2);
    steps++;
  }
  return steps;
}

console.log(sumAndMax([4, 9, 2])); // [ 15, 9 ]
console.log(countHalvings(1024));  // 10
```

<details>
<summary>Solution</summary>

- `sumAndMax`: two loops **one after the other**, O(n + n) = **O(n)**.
- `printGrid`: nested loops over two different sizes, **O(rows · cols)**. It is O(n²) only if the grid is square.
- `countHalvings`: `n` halves at every step, **O(log n)**. With 1024 it stops after 10 steps, because 2¹⁰ = 1024.

**How to recognize it:** count the loops, check whether they are nested, and check how fast the loop variable moves toward the end (by 1, or by halving).

</details>

### 2. Items in common (medium)

`commonItems(a, b)` returns the values that appear in both arrays. This version works, but it is slow with large arrays. What is its complexity? Rewrite it in O(n + m).

```ts
function commonItemsSlow(a: number[], b: number[]): number[] {
  return a.filter((x) => b.includes(x));
}

console.log(commonItemsSlow([1, 2, 3, 4], [3, 4, 5])); // [ 3, 4 ]
```

<details>
<summary>Solution</summary>

`filter` walks `a` (n items) and, for each one, `includes` walks `b` (m items): **O(n · m)**. The fix is to put `b` in a Set once, so each lookup is O(1):

```ts
function commonItems(a: number[], b: number[]): number[] {
  const inB = new Set(b);
  return a.filter((x) => inB.has(x));
}

console.log(commonItems([1, 2, 3, 4], [3, 4, 5])); // [ 3, 4 ]
console.log(commonItems([1, 2], [7, 8]));          // []
```

**How to recognize it:** a search (`includes`, `indexOf`, `find`) inside a loop. Almost always a Set or a Map removes the inner loop. **Complexity:** O(n + m) time, O(m) space.

</details>

### 3. A queue that slows down (medium)

This function processes tasks in order, first in first out. With 100,000 tasks it is much slower than expected. Why? Rewrite it so it is O(n).

```ts
function totalDurationSlow(durations: number[]): number {
  const queue = [...durations];
  let total = 0;
  while (queue.length > 0) {
    const next = queue.shift()!;
    total += next;
  }
  return total;
}

console.log(totalDurationSlow([5, 3, 8])); // 16
```

<details>
<summary>Solution</summary>

`shift()` removes the first element and moves every other element one place back: O(n) per call. Called n times, it is **O(n²)**. Instead of removing, keep an index of the next element to read:

```ts
function totalDuration(durations: number[]): number {
  let total = 0;
  let head = 0;
  while (head < durations.length) {
    total += durations[head];
    head++;
  }
  return total;
}

console.log(totalDuration([5, 3, 8])); // 16
```

**How to recognize it:** an array used as a queue with `shift()` inside a loop. The index trick comes back in the [Stacks and queues](../../data-structures/stacks-and-queues/) lesson and in BFS. **Complexity:** O(n) time, O(1) extra space.

</details>

## Further reading

- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/): complexity of common data structures and sorting algorithms
- [MDN: Array.prototype.shift()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift)
