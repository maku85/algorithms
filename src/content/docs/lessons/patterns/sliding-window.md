---
title: Sliding window
description: A range of an array that grows on the right and shrinks on the left, for problems on contiguous subarrays and substrings.
sidebar:
  order: 2
---

## What and why

Many problems ask about **contiguous** pieces of an array or a string: "the best 3 consecutive days", "the longest substring without repeats". Checking every piece is O(n²) or worse. A **sliding window** is a range `[left, right]` that moves through the input: `right` adds an element on one side, `left` removes one on the other, and you **update** the window's state instead of computing it again.

Each index moves only forward, so the whole scan is O(n). It is a special case of [two pointers](../two-pointers/), where everything between the two pointers matters.

There are two kinds:

- **Fixed size**: the window always has k elements. Add one on the right, remove one on the left.
- **Variable size**: grow on the right; when the window breaks the rule, shrink from the left until it is valid again.

## Minimal example

Fixed size: the best total over 3 consecutive days.

```ts
function bestWindowSum(values: number[], k: number): number {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += values[i]; // the first window
  let best = sum;
  for (let right = k; right < values.length; right++) {
    sum += values[right] - values[right - k]; // one in, one out
    best = Math.max(best, sum);
  }
  return best;
}

console.log(bestWindowSum([4, 2, 12, 3, 8, 1], 3)); // 23
```

The windows are 4+2+12 = 18, 2+12+3 = 17, 12+3+8 = 23 and 3+8+1 = 12. Each one is computed from the previous one in O(1), instead of adding up k numbers again.

## Variable size

The longest substring with no repeated character. The window grows on the right; when the new character is already inside, it shrinks on the left until the repeat is gone.

```ts
function longestWithoutRepeats(text: string): number {
  const inWindow = new Set<string>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    while (inWindow.has(text[right])) {
      inWindow.delete(text[left]); // shrink until text[right] can enter
      left++;
    }
    inWindow.add(text[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(longestWithoutRepeats('abacdcb')); // 4
console.log(longestWithoutRepeats('aaaa'));    // 1
```

In `'abacdcb'` the best window is `'bacd'`. The `while` inside the `for` does not make it O(n²): `left` moves forward at most n times in total.

The template, for every variable window:

```ts nocheck
for (let right = 0; right < n; right++) {
  // 1. add input[right] to the window state
  // 2. while the window breaks the rule: remove input[left] from the state, left++
  // 3. the window [left, right] is valid: update the answer
}
```

## Common mistakes

- **Computing each window from scratch.** Adding up k numbers for each position is O(n · k). Keep the state and update it.
- **The window size.** From `left` to `right` included there are `right - left + 1` elements, not `right - left`.
- **Negative numbers with sums.** "Shrink while the sum is too big" works only if all numbers are positive: with negatives, removing an element can make the sum grow. Then you need other tools (prefix sums with a Map).
- **Not contiguous.** A sliding window is for **contiguous** pieces. If the problem allows skipping elements ("subsequence"), it is usually [dynamic programming](../dynamic-programming-1d/).

## Exercises

### 1. Moving average (easy)

Return the average of each window of `k` consecutive values. `[10, 20, 30, 40]` with `k = 2` → `[15, 25, 35]`.

<details>
<summary>Solution</summary>

```ts
function movingAverages(values: number[], k: number): number[] {
  const result: number[] = [];
  let sum = 0;
  for (let right = 0; right < values.length; right++) {
    sum += values[right];
    if (right >= k) sum -= values[right - k]; // the element that left the window
    if (right >= k - 1) result.push(sum / k);
  }
  return result;
}

console.log(movingAverages([10, 20, 30, 40], 2)); // [ 15, 25, 35 ]
```

**How to recognize it:** "every k consecutive", a window of fixed size. **Complexity:** O(n) time, O(1) space besides the result.

</details>

### 2. Shortest stretch that reaches a target (medium)

`values` contains positive numbers. Return the length of the shortest contiguous stretch whose sum is at least `target`, or 0 if none exists. `[2, 1, 5, 2, 3, 2]` with `target = 7` → 2 (the stretch `5, 2`).

<details>
<summary>Solution</summary>

Grow on the right; while the sum reaches the target, record the length and shrink on the left to look for a shorter one.

```ts
function shortestReaching(values: number[], target: number): number {
  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < values.length; right++) {
    sum += values[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= values[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}

console.log(shortestReaching([2, 1, 5, 2, 3, 2], 7)); // 2
console.log(shortestReaching([1, 1, 1], 10));         // 0
```

This time the answer is updated **inside** the `while`, because here the valid windows are the ones that reach the target.

**How to recognize it:** "shortest" or "longest" contiguous stretch with a condition on its sum, and only positive numbers. **Complexity:** O(n) time, O(1) space.

</details>

### 3. At most k different characters (medium)

Return the length of the longest substring with at most `k` different characters. `"aabcbbd"` with `k = 2` → 4 (`"bcbb"`).

<details>
<summary>Solution</summary>

The state is how many times each character appears in the window. The rule breaks when the Map has more than `k` keys.

```ts
function longestWithKDistinct(text: string, k: number): number {
  const counts = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    counts.set(text[right], (counts.get(text[right]) ?? 0) + 1);
    while (counts.size > k) {
      const char = text[left];
      const remaining = counts.get(char)! - 1;
      if (remaining === 0) counts.delete(char); // gone from the window
      else counts.set(char, remaining);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(longestWithKDistinct('aabcbbd', 2)); // 4
console.log(longestWithKDistinct('aaa', 1));     // 3
```

**How to recognize it:** "longest substring" with a limit on what it contains. The window state is a Map of counts. **Complexity:** O(n) time, O(k) space.

</details>

## Further reading

- [Two pointers](../two-pointers/)
- [Arrays and strings](../../data-structures/arrays-and-strings/): prefix sums
