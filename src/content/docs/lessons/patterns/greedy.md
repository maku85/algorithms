---
title: Greedy
description: Taking the choice that looks best right now, when that is enough, and how to tell when it is not.
sidebar:
  order: 6
---

## What and why

A **greedy** algorithm builds the answer one step at a time and, at each step, takes the choice that looks best **right now**, without ever going back. No exploring every option like [backtracking](../backtracking/), no table of subproblems like dynamic programming: one pass, often after a sort. That makes greedy solutions short and fast, usually O(n log n).

The catch: the locally best choice is **not always** part of the best overall answer. A greedy algorithm is correct only for problems with the right structure, and in an interview you should be able to say **why** your choice is safe.

## Minimal example

You have a list of meetings and one room. How many meetings can take place, at most, without overlapping? Each meeting is `[start, end]`, and one can start at the exact time the previous one ends.

```ts
type Meeting = [number, number];

function maxMeetings(meetings: Meeting[]): number {
  const byEnd = [...meetings].sort((a, b) => a[1] - b[1]);
  let count = 0;
  let freeFrom = -Infinity; // when the room is free again
  for (const [start, end] of byEnd) {
    if (start >= freeFrom) {
      count++;
      freeFrom = end;
    }
  }
  return count;
}

console.log(maxMeetings([[9, 12], [10, 11], [11, 13], [12, 14], [13, 15]])); // 3
```

The choice: **the meeting that ends first**. Why is it safe? Whatever the best schedule is, its first meeting ends no earlier than ours. Swapping it for ours keeps the schedule valid and leaves the room free at least as early. So taking the earliest end never hurts. This kind of reasoning ("swap the best answer's choice for mine, and nothing gets worse") is how greedy algorithms are justified.

Other choices that look reasonable are wrong. Earliest start takes `[9, 12]` first and ends with 2 meetings. Shortest first fails on other inputs. Try to break your rule with small examples before trusting it.

## When greedy fails

Give change with the fewest coins, always taking the biggest coin that fits:

```ts
function greedyCoins(coins: number[], amount: number): number {
  const biggestFirst = [...coins].sort((a, b) => b - a);
  let count = 0;
  for (const coin of biggestFirst) {
    while (amount >= coin) {
      amount -= coin;
      count++;
    }
  }
  return amount === 0 ? count : -1;
}

console.log(greedyCoins([1, 2, 5, 10], 18)); // 4
console.log(greedyCoins([1, 3, 4], 6));      // 3
```

With euro-like coins it works: 10 + 5 + 2 + 1. With coins 1, 3 and 4 it takes 4 + 1 + 1 = three coins, but 3 + 3 uses only two. Taking the 4 looked best and was wrong, and greedy never goes back. The correct solution for any set of coins is [dynamic programming](../dynamic-programming-1d/).

## Common mistakes

- **Trusting a greedy rule without checking it.** Look for a small counterexample first. If you cannot find one and you can explain the "swap" argument, it is probably right.
- **Sorting by the wrong key.** For meetings, by end time; by start time or by length fails. The key **is** the algorithm.
- **Greedy where the choices interact.** If taking something now changes what is possible later in a complex way (coins, a knapsack with weights), you usually need dynamic programming.
- **Forgetting ties and edge cases.** Equal end times, empty input, a meeting that starts exactly when another ends: decide what `>=` or `>` means for the problem.

## Exercises

### 1. As many items as possible (easy)

With a `budget`, buy as many items as possible from a list of `prices`, each item at most once. `[20, 5, 12, 8]` with `budget = 25` → 3.

<details>
<summary>Solution</summary>

Take the cheapest first. Any purchase could swap an expensive item for a cheaper one not taken, spending less: so the cheapest items are always a safe choice.

```ts
function maxItems(prices: number[], budget: number): number {
  let count = 0;
  for (const price of [...prices].sort((a, b) => a - b)) {
    if (price > budget) break;
    budget -= price;
    count++;
  }
  return count;
}

console.log(maxItems([20, 5, 12, 8], 25)); // 3
console.log(maxItems([30, 40], 25));       // 0
```

**How to recognize it:** "as many as possible" when all items count the same. Smallest cost first. **Complexity:** O(n log n) time for the sort, O(n) space for the sorted copy.

</details>

### 2. Stepping stones (medium)

You stand on the first of a row of stones. `stones[i]` is the longest jump you can make from stone `i` (you can also jump shorter). Can you reach the last stone? `[1, 2, 0, 1, 3]` → `true`, `[2, 1, 0, 0, 1]` → `false`.

<details>
<summary>Solution</summary>

Walk the stones and keep **the farthest stone reachable so far**. If you get to a stone beyond it, you are stuck.

```ts
function canReachEnd(stones: number[]): boolean {
  let farthest = 0;
  for (let i = 0; i < stones.length; i++) {
    if (i > farthest) return false; // this stone cannot be reached
    farthest = Math.max(farthest, i + stones[i]);
  }
  return true;
}

console.log(canReachEnd([1, 2, 0, 1, 3])); // true
console.log(canReachEnd([2, 1, 0, 0, 1])); // false
```

In the second row, the stones 0, 1 and 2 can reach at most stone 2, which has 0: stone 3 is never reachable.

A backtracking solution would try every jump length: exponential. The greedy one only remembers the best reach.

**How to recognize it:** "can you reach", with a range of moves from each position. Keep the best value so far instead of trying each path. **Complexity:** O(n) time, O(1) space.

</details>

### 3. Merge overlapping periods (medium)

Each period is `[start, end]`, both included. Merge the periods that overlap or touch, and return the result sorted. `[[5, 8], [1, 4], [3, 5], [10, 12], [11, 11]]` → `[[1, 8], [10, 12]]`.

<details>
<summary>Solution</summary>

Sort by start. Then each period either overlaps the last merged one (extend it) or starts after it (begin a new one).

```ts
function mergePeriods(periods: [number, number][]): [number, number][] {
  const byStart = [...periods].sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [start, end] of byStart) {
    const last = merged[merged.length - 1];
    if (last !== undefined && start <= last[1]) {
      last[1] = Math.max(last[1], end); // overlaps: extend
    } else {
      merged.push([start, end]);        // a gap: new period
    }
  }
  return merged;
}

console.log(JSON.stringify(mergePeriods([[5, 8], [1, 4], [3, 5], [10, 12], [11, 11]]))); // [[1,8],[10,12]]
```

`Math.max` matters: `[11, 11]` is inside `[10, 12]`, and without it the end would shrink to 11.

**How to recognize it:** intervals, overlaps, calendars. Sorting by start (or by end, as in the minimal example) is almost always the first step. **Complexity:** O(n log n) time, O(n) space.

</details>

## Further reading

- [Backtracking](../backtracking/)
- [Dynamic programming 1D](../dynamic-programming-1d/): the coin problem solved correctly
