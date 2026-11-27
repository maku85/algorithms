---
title: Binary search
description: Halving the search space at every step, one template for finding a boundary, and binary search on the answer.
sidebar:
  order: 3
---

## What and why

To find a word in a paper dictionary, you do not read every page: you open it in the middle, see whether the word comes before or after, and throw away half. **Binary search** does the same on a sorted array. Each step halves what is left, so a million elements need about 20 steps: O(log n) instead of the O(n) of `indexOf`.

The idea is wider than "find a value in an array". It works whenever there is a **boundary**: a point before which a condition is false and after which it is true. Finding that boundary is the real pattern.

## Minimal example

```ts
function binarySearch(sorted: number[], target: number): number {
  let low = 0;
  let high = sorted.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) low = mid + 1; // target is in the right half
    else high = mid - 1;                     // target is in the left half
  }
  return -1;
}

const primes = [2, 3, 5, 7, 11, 13, 17];
console.log(binarySearch(primes, 11)); // 4
console.log(binarySearch(primes, 4));  // -1
```

## One template: find the boundary

Many questions are not "is it there?" but "where does something start?": the first value ≥ x, the first bad version, the smallest speed that is fast enough. They all have the same shape: a condition that is **false, false, …, false, true, true, …, true**. We want the first `true`.

```ts
// First index whose value is >= target, or sorted.length if there is none.
function lowerBound(sorted: number[], target: number): number {
  let low = 0;
  let high = sorted.length; // the answer may be "after the end"
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] >= target) high = mid; // mid may be the answer: keep it
    else low = mid + 1;                    // mid is too small: throw it away
  }
  return low; // low === high: the boundary
}

console.log(lowerBound([1, 3, 3, 3, 8], 3)); // 1
console.log(lowerBound([1, 3, 3, 3, 8], 4)); // 4
console.log(lowerBound([1, 3, 3, 3, 8], 9)); // 5
```

To use it on a new problem, change only the condition. Two rules keep it correct:

- `high = mid` when the condition is true (mid could be the first true), `low = mid + 1` when it is false.
- `mid` rounded **down**, so `low` always moves forward and the loop always ends.

## Binary search on the answer

The boundary does not have to be in an array. Here we search a **number**: the biggest whole number whose square is at most n. The condition "x · x > n" is false for small x and true for big x, so we look for the first x where it is true, then step back by one.

```ts
function intSqrt(n: number): number {
  let low = 0;
  let high = n + 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (mid * mid > n) high = mid;
    else low = mid + 1;
  }
  return low - 1;
}

console.log(intSqrt(30)); // 5
console.log(intSqrt(36)); // 6
```

This is the trick behind many "minimum speed", "minimum capacity", "maximum distance" problems: if you can check a candidate answer quickly, and the check changes from false to true only once, binary search finds the best one (exercise 3).

## Common mistakes

- **An unsorted array.** Binary search on unsorted data returns wrong answers without any error. Sorting first costs O(n log n): worth it only if you search many times.
- **A loop that never ends.** With `low = mid` and `mid` rounded down, when `high = low + 1` nothing moves. Follow the template: `low = mid + 1`, `high = mid`.
- **`high = length - 1` when the answer can be "none".** If the answer may be past the last element, start with `high = length`.
- **A condition that is not monotonic.** If the condition goes false, true, false, there is no single boundary and binary search finds a random one.

## Exercises

### 1. How many times (easy)

Count how many times `target` appears in a sorted array, in O(log n). `[1, 3, 3, 3, 8]` and 3 → 3.

<details>
<summary>Solution</summary>

The equal values form a block: it starts at the first value ≥ target and ends just before the first value ≥ target + 1.

```ts
function countSorted(sorted: number[], target: number): number {
  return lowerBound(sorted, target + 1) - lowerBound(sorted, target);
}

console.log(countSorted([1, 3, 3, 3, 8], 3)); // 3
console.log(countSorted([1, 3, 3, 3, 8], 4)); // 0
```

This works for whole numbers. For any values, write a second search with the condition `sorted[mid] > target`.

**How to recognize it:** a sorted array and a question about **where** a block of values starts or ends. **Complexity:** O(log n) time, O(1) space.

</details>

### 2. The smallest in a rotated array (medium)

A sorted array of different numbers was rotated: `[2, 5, 9, 15, 18]` became `[15, 18, 2, 5, 9]`. Find the smallest number in O(log n).

<details>
<summary>Solution</summary>

Compare with the last element: the numbers from the smallest to the end are ≤ the last, the ones before are bigger. That is a boundary: false, false, true, true, true.

```ts
function rotatedMin(nums: number[]): number {
  const last = nums[nums.length - 1];
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] <= last) high = mid;
    else low = mid + 1;
  }
  return nums[low];
}

console.log(rotatedMin([15, 18, 2, 5, 9])); // 2
console.log(rotatedMin([1, 2, 3]));         // 1
```

**How to recognize it:** the array is "almost sorted", and the problem asks for better than O(n). Look for a condition that splits it in two parts. **Complexity:** O(log n) time, O(1) space.

</details>

### 3. The slowest printer that is fast enough (medium)

There are documents with `pages[i]` pages and `hours` hours to print them all. A printer with speed `s` pages per hour works on one document at a time, and a document of `p` pages takes `Math.ceil(p / s)` hours (it cannot start the next one in the same hour). What is the smallest whole speed that finishes in time? `pages = [12, 7, 30, 18]`, `hours = 6` → 15.

<details>
<summary>Solution</summary>

Checking one speed is easy: add up the hours. And if a speed is enough, every higher speed is enough too: false, …, false, true, …, true. The answer is between 1 and the largest document (at that speed every document takes one hour).

```ts
function slowestEnough(pages: number[], hours: number): number {
  const finishes = (speed: number) =>
    pages.reduce((total, p) => total + Math.ceil(p / speed), 0) <= hours;
  let low = 1;
  let high = Math.max(...pages);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (finishes(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}

console.log(slowestEnough([12, 7, 30, 18], 6)); // 15
console.log(slowestEnough([12, 7, 30, 18], 4)); // 30
```

**How to recognize it:** "the minimum (or maximum) value such that…", with a check that is easy for one candidate and monotonic. **Complexity:** O(n log m) time, where m is the largest document: log m candidates, each checked in O(n). O(1) space.

</details>

## Further reading

- [Big-O notation](../../basics/big-o/): why halving gives O(log n)
- [Trees](../../data-structures/trees/): a binary search tree is binary search turned into a structure
