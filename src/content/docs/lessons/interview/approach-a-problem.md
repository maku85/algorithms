---
title: How to approach a problem
description: The steps to follow in a coding interview, a worked example, and a table from the clues in a problem to the pattern that solves it.
sidebar:
  order: 1
---

## What and why

In a coding interview, the interviewer watches **how** you get to the solution as much as the solution itself: whether you ask the right questions, start from something that works, improve it with a reason, and check your code. A candidate who reasons aloud and ends with a correct O(n²) solution often does better than one who types a half-remembered O(n) solution in silence and cannot explain it.

The good news: the process is always the same, and it can be practiced.

## The steps

1. **Understand and clarify.** Repeat the problem in your own words. Ask about what is not said: Can the input be empty? Are there negative numbers, duplicates? Is it sorted? How big can it be? What do I return if there is no answer?
2. **Examples.** Write one normal example and work out the answer by hand. Then the edge cases: empty, one element, all equal, no answer.
3. **Brute force first.** Say the simplest solution that works, and its complexity. You do not have to write it, but saying it shows you understood the problem and gives you a fallback.
4. **Improve.** Look for what the brute force does again and again, and for the clues in the text (the table below). Say the idea and its complexity **before** coding, and check that the interviewer agrees.
5. **Code.** Clear names, small helpers, talking while you write. Do not worry about the perfect syntax of a rare method: say what you would look up.
6. **Test.** Run your code by hand on your example, line by line, with the values of the variables. Then on the edge cases. Most bugs are found here, by you, which counts in your favor.
7. **Complexity.** State time and space. Mention what you would change if the input were huge, or if memory were tight.

## A worked example

> `prices[i]` is the price of a share on day `i`. Buy once and sell once, on a later day. What is the best profit? If no profit is possible, return 0.

**1. Clarify.** Can I buy and sell on the same day? (No profit anyway.) Can the array be empty? (Yes: return 0.) Are prices whole numbers? (Yes.)

**2. Examples.** `[7, 3, 5, 1, 6, 4]` → buy at 1, sell at 6: 5. `[9, 7, 4]` → prices only fall: 0.

**3 and 4. Brute force, then improve.** Try every pair of days: O(n²). What does it repeat? For each selling day, it looks again at all the days before it to find the cheapest. But "the cheapest day so far" can be **kept** in one variable while we walk the array: O(n), O(1) space.

```ts
// Brute force: every buy day, every later sell day. O(n²).
function bestProfitBrute(prices: number[]): number {
  let best = 0;
  for (let buy = 0; buy < prices.length; buy++) {
    for (let sell = buy + 1; sell < prices.length; sell++) {
      best = Math.max(best, prices[sell] - prices[buy]);
    }
  }
  return best;
}

// Improved: for each day, the best buy is the cheapest day before it. O(n).
function bestProfit(prices: number[]): number {
  let cheapest = Infinity;
  let best = 0;
  for (const price of prices) {
    best = Math.max(best, price - cheapest); // sell today
    cheapest = Math.min(cheapest, price);    // or remember today as a buy day
  }
  return best;
}

console.log(bestProfit([7, 3, 5, 1, 6, 4])); // 5
console.log(bestProfit([9, 7, 4]));          // 0
console.log(bestProfit([]));                 // 0
console.log(bestProfit([2, 9, 1, 3]) === bestProfitBrute([2, 9, 1, 3])); // true
```

**6. Test.** On `[7, 3, 5, 1, 6, 4]`: cheapest goes 7, 3, 3, 1, 1, 1; best goes 0, 0, 2, 2, 5, 5. The order of the two lines matters: selling is checked **before** today becomes the cheapest, so we never buy and sell on the same day. Comparing with the brute force on a few inputs is a cheap way to gain confidence.

**7. Complexity.** O(n) time, O(1) space.

## From the clue to the pattern

| If the problem says… | Think of |
|---|---|
| "seen before", "duplicates", "count", "pair with a sum" (unsorted) | [Hash maps and sets](../../data-structures/hash-maps-and-sets/) |
| sorted array, pair or triple with a target, "in place" | [Two pointers](../../patterns/two-pointers/) |
| contiguous subarray or substring, "longest / shortest with…" | [Sliding window](../../patterns/sliding-window/) |
| many range sums on the same array | prefix sums ([Arrays and strings](../../data-structures/arrays-and-strings/)) |
| sorted input and better than O(n), "the minimum value such that…" | [Binary search](../../patterns/binary-search/) |
| matching brackets, undo, "the next greater element" | [Stacks and queues](../../data-structures/stacks-and-queues/) |
| "the k largest / smallest / most frequent", data that keeps arriving | [Heaps](../../data-structures/heaps/) |
| tree, nested data, an answer built from the children | [Trees](../../data-structures/trees/), [recursion](../../basics/recursion/) |
| grid, network, dependencies, "connected", "fewest steps" | [Graphs](../../data-structures/graphs/), [BFS and DFS](../../patterns/bfs-and-dfs/) |
| "all the combinations / subsets / orders", small n (≤ 20) | [Backtracking](../../patterns/backtracking/) |
| intervals, schedules, "as many as possible" | sort, then [greedy](../../patterns/greedy/) |
| "how many ways", "minimum / maximum", choices that interact | [Dynamic programming 1D](../../patterns/dynamic-programming-1d/), [2D](../../patterns/dynamic-programming-2d/) |

The input size is a clue too (see [Big-O](../../basics/big-o/)): n up to 20 allows exponential; up to a few thousand allows O(n²); 100,000 or more needs O(n log n) or O(n).

## Common mistakes

- **Coding right away.** Five minutes of questions and examples save twenty of rewriting. The interviewer expects them.
- **Silence.** If you think without speaking, the interviewer cannot help you or give you credit. Say what you are trying, even when you are stuck.
- **Skipping the brute force.** "I know there is a clever trick" with nothing on the board is worse than a working O(n²) and a plan.
- **Not testing.** Saying "I think it works" instead of running your example by hand. Find your own bugs before the interviewer does.
- **Ignoring hints.** A hint is not a failure: using it well is part of what is evaluated.
- **Memorizing solutions instead of patterns.** Interviewers change the details on purpose. Practice recognizing the clue, then the pattern, then the code.

## Exercises

For each problem, go through the steps: clarify, examples, brute force, improvement, code, test, complexity. The solution says which pattern it uses, but try to find it from the clues first.

### 1. Same numbers, different order (easy)

Return `true` if two arrays contain the same numbers the same number of times, in any order. `[3, 1, 2, 1]` and `[1, 1, 3, 2]` → `true`; `[1, 2]` and `[1, 1]` → `false`.

<details>
<summary>Solution</summary>

**Pattern:** counting, so a [hash map](../../data-structures/hash-maps-and-sets/). Brute force: sort both and compare, O(n log n). With a Map: add one for each number of the first array, subtract one for the second; every count must end at zero.

```ts
function sameNumbers(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<number, number>();
  for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1);
  for (const x of b) {
    const left = counts.get(x) ?? 0;
    if (left === 0) return false; // b has an extra x
    counts.set(x, left - 1);
  }
  return true;
}

console.log(sameNumbers([3, 1, 2, 1], [1, 1, 3, 2])); // true
console.log(sameNumbers([1, 2], [1, 1]));             // false
```

**Complexity:** O(n) time, O(n) space. The length check first makes "every count is zero at the end" automatic.

</details>

### 2. The most used words (medium)

Return the `k` most frequent words of a list, from the most frequent; words with the same count in alphabetical order. `['tea', 'code', 'tea', 'map', 'code', 'tea']` with `k = 2` → `['tea', 'code']`.

<details>
<summary>Solution</summary>

**Pattern:** counting with a [hash map](../../data-structures/hash-maps-and-sets/), then the top k. Sorting all the different words is the simplest and is fine to propose first; a [heap](../../data-structures/heaps/) of size k is the improvement when there are many different words and k is small.

```ts
function topWords(words: string[], k: number): string[] {
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  return [...counts.keys()]
    .sort((a, b) => counts.get(b)! - counts.get(a)! || a.localeCompare(b))
    .slice(0, k);
}

console.log(topWords(['tea', 'code', 'tea', 'map', 'code', 'tea'], 2)); // [ 'tea', 'code' ]
console.log(topWords(['b', 'a'], 2));                                   // [ 'a', 'b' ]
```

`counts.get(b)! - counts.get(a)!` is 0 when the counts are equal, and then `||` moves on to the alphabetical comparison.

**Complexity:** O(n + u log u) time, where u is the number of different words; O(u) space. With a heap: O(n + u log k).

</details>

### 3. How many rooms (medium)

Each meeting is `[start, end]`, and a meeting can start in a room at the exact time another one ends there. What is the smallest number of rooms that holds all the meetings? `[[9, 10], [9, 12], [11, 13], [10, 11], [12, 14]]` → 2.

<details>
<summary>Solution</summary>

**Pattern:** intervals, so sort first. Sort the start times and the end times separately, then walk the starts with a second pointer on the ends ([two pointers](../../patterns/two-pointers/)). When a meeting starts, if the earliest end not yet used has already come, that room is free; otherwise a new room is needed.

```ts
function roomsNeeded(meetings: [number, number][]): number {
  const starts = meetings.map((m) => m[0]).sort((a, b) => a - b);
  const ends = meetings.map((m) => m[1]).sort((a, b) => a - b);
  let rooms = 0;
  let nextEnd = 0;
  for (const start of starts) {
    if (start >= ends[nextEnd]) nextEnd++; // a meeting is over: reuse its room
    else rooms++;                         // every room is busy: open one more
  }
  return rooms;
}

console.log(roomsNeeded([[9, 10], [9, 12], [11, 13], [10, 11], [12, 14]])); // 2
console.log(roomsNeeded([[1, 5], [2, 6], [3, 7]]));                          // 3
```

Another good solution keeps a min-[heap](../../data-structures/heaps/) of the end times of the rooms in use. Both are O(n log n).

**Complexity:** O(n log n) time for the sorts, O(n) space.

</details>

## Further reading

- [Big-O notation](../../basics/big-o/): the first lesson, to review the complexities you will be asked about
- [Tech Interview Handbook](https://www.techinterviewhandbook.org/coding-interview-prep/): a free guide to preparing for coding interviews
