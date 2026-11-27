---
title: Arrays and strings
description: What each array operation costs, working in place, prefix sums, and the traps of strings.
sidebar:
  order: 1
---

## What and why

Most interview problems start with an array or a string. Before choosing an algorithm, you need to know what the basic operations cost, because the slow ones hide behind short method names.

| Operation | Cost | Why |
|---|---|---|
| `items[i]`, `items.length` | O(1) | the position is computed directly |
| `push`, `pop` | O(1) | they work at the end, nothing moves |
| `shift`, `unshift`, `splice` in the middle | O(n) | every element after the change moves |
| `includes`, `indexOf`, `find` | O(n) | they look at the elements one by one |
| `slice`, `[...items]`, `concat` | O(k) | they copy k elements |
| `sort` | O(n log n) | |

Strings work like read-only arrays of characters: `text[i]` is O(1), but every "change" creates a new string.

## Minimal example

Two techniques that come back again and again: **working in place** (changing the array without a copy, so O(1) extra space) and **prefix sums**.

```ts
// Reverse in place: swap the two ends and move inward.
function reverseRange(items: number[], from: number, to: number): void {
  while (from < to) {
    [items[from], items[to]] = [items[to], items[from]];
    from++;
    to--;
  }
}

const values = [1, 2, 3, 4, 5];
reverseRange(values, 0, values.length - 1);
console.log(values); // [ 5, 4, 3, 2, 1 ]

// Prefix sums: prefix[i] is the sum of the first i elements.
function buildPrefix(items: number[]): number[] {
  const prefix = [0];
  for (const item of items) prefix.push(prefix[prefix.length - 1] + item);
  return prefix;
}

const prefix = buildPrefix([3, 1, 4, 1, 5]);
console.log(prefix); // [ 0, 3, 4, 8, 9, 14 ]
// Sum of the elements from index 1 to 3 (1 + 4 + 1), in O(1):
console.log(prefix[4] - prefix[1]); // 6
```

Prefix sums cost O(n) once, then answer any "sum from i to j" in O(1). They pay off when there are many questions on the same array.

## Characters as numbers

When the input is only lowercase letters, an array of 26 counters is a small, fast alternative to a Map:

```ts
function letterCounts(word: string): number[] {
  const counts = new Array<number>(26).fill(0);
  for (const char of word) counts[char.charCodeAt(0) - 'a'.charCodeAt(0)]++;
  return counts;
}

const counts = letterCounts('banana');
console.log(counts[0], counts[1], counts[13]); // 3 1 2
```

`charCodeAt(0) - 'a'.charCodeAt(0)` turns `'a'` into 0, `'b'` into 1, and so on.

## Common mistakes

- **`sort()` without a compare function.** It sorts as strings: `[10, 9, 1].sort()` gives `[1, 10, 9]`. For numbers, always write `sort((a, b) => a - b)`.
- **Off by one.** Is the end index included or not? `slice(1, 3)` takes indices 1 and 2. Decide it once per function and write it in a comment.
- **Changing an array while you loop over it.** Removing elements inside a `for` skips the next one. Build a new array, or loop from the end.
- **Comparing arrays with `===`.** It compares references: `[1] === [1]` is `false`. Compare element by element, or compare a string key.
- **Emoji and accented letters.** `'😀'.length` is 2, because some characters take two code units. `[...text]` splits by real characters. Interview problems usually say "only ASCII letters": if they do not, ask.

## Exercises

### 1. Sales between two days (easy)

`sales[i]` is the money made on day `i`. You will receive many questions "how much from day `from` to day `to`, both included?". Write `makeSalesQuery(sales)` that prepares the data once and returns a function that answers each question in O(1).

<details>
<summary>Solution</summary>

```ts
function makeSalesQuery(sales: number[]): (from: number, to: number) => number {
  const sums = buildPrefix(sales);
  return (from, to) => sums[to + 1] - sums[from];
}

const salesBetween = makeSalesQuery([20, 0, 35, 10, 5]);
console.log(salesBetween(0, 4)); // 70
console.log(salesBetween(2, 3)); // 45
console.log(salesBetween(1, 1)); // 0
```

**How to recognize it:** many sum questions on ranges of the same array, and the array does not change. **Complexity:** O(n) to prepare, O(1) per question, O(n) space.

</details>

### 2. Rotate in place (medium)

Rotate an array `k` positions to the right, in place: `[1, 2, 3, 4, 5]` with `k = 2` becomes `[4, 5, 1, 2, 3]`. Use O(1) extra space. `k` can be bigger than the length.

<details>
<summary>Solution</summary>

Three reversals: the whole array, then the first `k` elements, then the rest.

```ts
function rotateRight(items: number[], k: number): void {
  const n = items.length;
  if (n === 0) return;
  k = k % n;
  reverseRange(items, 0, n - 1);  // [5, 4, 3, 2, 1]
  reverseRange(items, 0, k - 1);  // [4, 5, 3, 2, 1]
  reverseRange(items, k, n - 1);  // [4, 5, 1, 2, 3]
}

const rotated = [1, 2, 3, 4, 5];
rotateRight(rotated, 2);
console.log(rotated); // [ 4, 5, 1, 2, 3 ]

const small = [1, 2, 3];
rotateRight(small, 4);
console.log(small); // [ 3, 1, 2 ]
```

The simple solution (`items.unshift(items.pop()!)` k times) is O(n · k), because each `unshift` moves everything.

**How to recognize it:** "in place", "O(1) extra space" and moving blocks of an array. Reversing parts is a known trick: if it does not come to mind, a copy in O(n) space is a fine first answer. **Complexity:** O(n) time, O(1) space.

</details>

### 3. Compress a string (medium)

Replace each run of the same character with the character and the length of the run: `"aaabccdddd"` becomes `"a3b1c2d4"`. If the result is not shorter than the input, return the input.

<details>
<summary>Solution</summary>

```ts
function compress(text: string): string {
  const parts: string[] = [];
  let runStart = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || text[i] !== text[runStart]) {
      parts.push(text[runStart] + (i - runStart));
      runStart = i;
    }
  }
  const result = parts.join('');
  return result.length < text.length ? result : text;
}

console.log(compress('aaabccdddd')); // a3b1c2d4
console.log(compress('abc'));        // abc
console.log(JSON.stringify(compress(''))); // ""
```

The loop goes one step past the end (`i <= text.length`) so that the last run is closed with the same code as the others.

**How to recognize it:** "runs" of equal elements next to each other. Keep the start of the current run and close it when the element changes. **Complexity:** O(n) time, O(n) space for the result.

</details>

## Further reading

- [Big-O notation](../../basics/big-o/)
- [MDN: Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)
- [MDN: Array.prototype.sort()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
