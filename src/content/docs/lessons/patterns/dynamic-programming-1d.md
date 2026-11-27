---
title: Dynamic programming 1D
description: Solving each subproblem once and remembering the answer, from memoization to a table, with one index.
sidebar:
  order: 7
---

## What and why

In the [recursion](../../basics/recursion/) lesson, `fib(20)` made 21,891 calls, because it computed the same values again and again. **Dynamic programming** (DP) fixes that with one idea: **solve each subproblem once, remember the answer, reuse it**. Exponential becomes linear.

It applies when two things are true:

- the problem can be split into **smaller versions of itself** (as in recursion);
- the same smaller versions **come back** many times (overlapping subproblems).

The typical questions: "how many ways…", "the minimum / maximum…", "is it possible…". In this lesson the subproblems depend on one number (a position, an amount): a one-dimensional table. The [next lesson](../dynamic-programming-2d/) uses two.

## Minimal example

Two ways to remember. **Memoization** (top-down): keep the recursive function, and store each result in a Map before returning it. **Tabulation** (bottom-up): fill a table from the smallest cases up, with a loop.

```ts
function fibMemo(n: number, memo = new Map<number, number>()): number {
  if (n < 2) return n;
  const known = memo.get(n);
  if (known !== undefined) return known; // already solved: reuse it
  const value = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
  memo.set(n, value);
  return value;
}

function fibTable(n: number): number {
  const table = [0, 1];
  for (let i = 2; i <= n; i++) table[i] = table[i - 1] + table[i - 2];
  return table[n];
}

console.log(fibMemo(50));  // 12586269025
console.log(fibTable(50)); // 12586269025
```

Both are O(n). The naive version would need billions of calls for `fib(50)`.

Memoization is often easier to write: you start from the recursive solution and add the Map. Tabulation has no recursion (no stack limit) and makes it easier to save memory: `fibTable` only ever reads the last two values, so two variables would be enough, O(1) space.

## The recipe

1. **The state.** Write in one sentence what `dp[i]` means: "the fewest coins that make the amount i". If you cannot say it, you are not ready to code.
2. **The recurrence.** How `dp[i]` is built from smaller states: "the last coin is some coin c, so dp[i] = dp[i − c] + 1, choosing the best c".
3. **The base cases.** The smallest states, known without computing: "dp[0] = 0, zero coins for zero".
4. **The order.** Fill the table so that every state is ready before it is needed: here, from 0 up.
5. **The answer.** Where it is: `dp[amount]`.

The coin problem that [greedy](../greedy/) got wrong, solved with the recipe:

```ts
function fewestCoins(coins: number[], amount: number): number {
  // best[a] = the fewest coins that make the amount a (Infinity if impossible)
  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) best[a] = Math.min(best[a], best[a - coin] + 1);
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}

console.log(fewestCoins([1, 3, 4], 6)); // 2
console.log(fewestCoins([5, 10], 3));   // -1
```

Greedy committed to the coin 4. DP tries every last coin for every amount and keeps the best, so it finds 3 + 3. Cost: O(amount · coins).

## Common mistakes

- **Coding before defining the state.** Most wrong DP solutions come from a vague `dp[i]`. Write the sentence in a comment first.
- **Wrong base cases.** `best[0] = 0` and the others `Infinity`: start them at 0 and every amount looks free.
- **Filling in the wrong order.** If `dp[i]` reads `dp[i + 1]`, a loop from 0 up reads values not computed yet.
- **A memo key that is missing part of the state.** If the function has two changing parameters, the key must contain both.
- **Subsequence or subarray?** A subarray is contiguous ([sliding window](../sliding-window/)); a subsequence can skip elements, and that is where DP usually comes in (exercise 3).

## Exercises

### 1. Climbing stairs (easy)

You climb a staircase of `n` steps, 1 or 2 steps at a time. In how many different ways can you reach the top? `n = 5` → 8. Use O(1) space.

<details>
<summary>Solution</summary>

To reach step i, the last move came from step i − 1 or from step i − 2: `ways[i] = ways[i - 1] + ways[i - 2]`, with `ways[0] = ways[1] = 1`. It is Fibonacci again. Only the last two values are needed:

```ts
function waysToClimb(n: number): number {
  let twoBelow = 1; // ways[0]
  let oneBelow = 1; // ways[1]
  for (let i = 2; i <= n; i++) {
    const current = oneBelow + twoBelow;
    twoBelow = oneBelow;
    oneBelow = current;
  }
  return oneBelow;
}

console.log(waysToClimb(5)); // 8
console.log(waysToClimb(1)); // 1
```

**How to recognize it:** "in how many ways" to reach a point, with a few possible last moves. The count for a point is the sum of the counts of the points you can come from. **Complexity:** O(n) time, O(1) space.

</details>

### 2. Shifts with a day off (medium)

`pay[i]` is what you earn if you work on day `i`. You cannot work two days in a row. What is the most you can earn? `[3, 10, 4, 2, 8]` → 18 (days 1 and 4).

<details>
<summary>Solution</summary>

State: `best[i]` = the most you can earn with the days from 0 to i. On day i you either rest (`best[i - 1]`) or work, and then the day before was a rest (`best[i - 2] + pay[i]`).

```ts
function bestPay(pay: number[]): number {
  let twoBefore = 0; // best up to day i - 2
  let oneBefore = 0; // best up to day i - 1
  for (const amount of pay) {
    const current = Math.max(oneBefore, twoBefore + amount);
    twoBefore = oneBefore;
    oneBefore = current;
  }
  return oneBefore;
}

console.log(bestPay([3, 10, 4, 2, 8])); // 18
console.log(bestPay([]));               // 0
```

Greedy fails here too: taking the best day first (10) and then the best day allowed works on this input, but on `[5, 6, 5]` it gives 6 instead of 10.

**How to recognize it:** a choice for each element ("take it or not"), with a rule that links neighbors, and a maximum to find. **Complexity:** O(n) time, O(1) space.

</details>

### 3. Longest rising subsequence (medium)

Return the length of the longest subsequence (not necessarily contiguous) whose values strictly increase. `[3, 1, 4, 1, 5, 9, 2, 6]` → 4 (for example 1, 4, 5, 9).

<details>
<summary>Solution</summary>

State: `longest[i]` = the length of the longest rising subsequence that **ends at** index i. It extends the best one ending at some earlier, smaller value.

```ts
function longestRising(values: number[]): number {
  const longest = new Array<number>(values.length).fill(1); // each value alone
  for (let i = 1; i < values.length; i++) {
    for (let j = 0; j < i; j++) {
      if (values[j] < values[i]) longest[i] = Math.max(longest[i], longest[j] + 1);
    }
  }
  return Math.max(0, ...longest);
}

console.log(longestRising([3, 1, 4, 1, 5, 9, 2, 6])); // 4
console.log(longestRising([5, 4, 3]));                // 1
```

The answer is not `longest[n - 1]`, but the maximum over all the positions: the best subsequence can end anywhere. "Ends at i" is a common trick to make the state easy to extend. (An O(n log n) solution exists, with binary search; it is rarely expected.)

**How to recognize it:** "subsequence", "skip elements", and a best length or sum. **Complexity:** O(n²) time, O(n) space.

</details>

## Further reading

- [Recursion and divide and conquer](../../basics/recursion/): where `fib` went exponential
- [Greedy](../greedy/): when the simple choice is enough
- [Dynamic programming 2D](../dynamic-programming-2d/)
