---
title: Dynamic programming 2D
description: When the state needs two numbers, a table of rows and columns (paths on grids, comparing two strings, the knapsack).
sidebar:
  order: 8
---

## What and why

Sometimes one number is not enough to describe a subproblem. A cell of a grid needs a row and a column. Comparing two strings needs a position in each. A knapsack needs "which items" and "how much space is left". Then the table has **two dimensions**: `dp[i][j]`.

The [recipe](../dynamic-programming-1d/) does not change: state in one sentence, recurrence, base cases, order, where the answer is. Only the table is bigger, and the cost is usually O(rows · columns).

## Minimal example

How many paths go from the top-left to the bottom-right cell of a grid, moving only right or down, without crossing the blocked cells (`#`)?

```ts
function countPaths(grid: string[]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  // paths[r][c] = the number of ways to reach cell (r, c)
  const paths: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '#') continue; // blocked: 0 ways
      if (r === 0 && c === 0) {
        paths[r][c] = 1;
        continue;
      }
      const fromAbove = r > 0 ? paths[r - 1][c] : 0;
      const fromLeft = c > 0 ? paths[r][c - 1] : 0;
      paths[r][c] = fromAbove + fromLeft;
    }
  }
  return paths[rows - 1][cols - 1];
}

console.log(countPaths(['...', '...', '...'])); // 6
console.log(countPaths(['...', '.#.', '...'])); // 2
```

Every cell is reached either from above or from the left, so its count is the sum of those two. Filling row by row, left to right, guarantees both are ready. Cost: O(rows · cols).

`Array.from({ length: rows }, () => new Array(cols).fill(0))` creates a **different** array for each row. See the first common mistake for why that matters.

## Two strings

The longest common subsequence: the longest sequence of characters that appears in both strings, in the same order, not necessarily contiguous. It is the idea behind `diff` tools.

```ts
function longestCommon(a: string, b: string): number {
  // common[i][j] = the answer for the first i characters of a and the first j of b
  const common = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) common[i][j] = common[i - 1][j - 1] + 1; // use both
      else common[i][j] = Math.max(common[i - 1][j], common[i][j - 1]);   // drop one
    }
  }
  return common[a.length][b.length];
}

console.log(longestCommon('pancake', 'cupcake')); // 5
console.log(longestCommon('abc', 'xyz'));         // 0
```

Look at the last characters. If they are equal, they can be the end of the common subsequence: one more than the answer without both. If not, at least one of them is not used: drop it, and keep the better of the two options.

The table has one row and one column more than the strings: row 0 and column 0 stand for "the empty prefix", whose answer is 0. That is why the code reads `a[i - 1]`: `common[i]` is about the first i characters, the last of which is at index i − 1.

## Common mistakes

- **`new Array(rows).fill(new Array(cols).fill(0))`.** It creates **one** row array and puts the same one in every row: writing a cell changes the whole column. Use `Array.from` with a function, as above.
- **Off by one with prefixes.** With a table of size (n + 1) × (m + 1), cell `[i][j]` is about the first i and j characters: the characters are `a[i - 1]` and `b[j - 1]`.
- **The wrong fill order.** Each cell must read only cells already filled. If it reads up and left, go row by row, left to right.
- **Too much memory.** Two strings of 100,000 characters give a table of 10 billion cells. When each row reads only the previous one, keep just two rows: O(m) space.
- **Needing the solution, not just its value.** The table gives the length; to get the actual subsequence, walk back from the last cell, following the choice that produced each value.

## Exercises

### 1. Cheapest path on a grid (easy)

Each cell of a grid has a cost. Moving only right or down, what is the lowest total cost from the top-left to the bottom-right cell, counting both ends? `[[2, 1, 4], [3, 8, 1], [6, 1, 2]]` → 10 (2 → 1 → 4 → 1 → 2).

<details>
<summary>Solution</summary>

```ts
function cheapestPath(cost: number[][]): number {
  const rows = cost.length;
  const cols = cost[0].length;
  // best[r][c] = the lowest cost to reach (r, c), including its own cost
  const best = Array.from({ length: rows }, () => new Array<number>(cols).fill(Infinity));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 && c === 0) best[r][c] = cost[r][c];
      else {
        const fromAbove = r > 0 ? best[r - 1][c] : Infinity;
        const fromLeft = c > 0 ? best[r][c - 1] : Infinity;
        best[r][c] = cost[r][c] + Math.min(fromAbove, fromLeft);
      }
    }
  }
  return best[rows - 1][cols - 1];
}

console.log(cheapestPath([[2, 1, 4], [3, 8, 1], [6, 1, 2]])); // 10
```

Same shape as `countPaths`, with `min` instead of a sum. Outside the grid the cost is `Infinity`, so `min` never picks it.

**How to recognize it:** a grid, moves only in some directions, a minimum or maximum. **Complexity:** O(rows · cols) time and space.

</details>

### 2. How many edits (medium)

The edit distance between two words is the smallest number of single-character edits (insert, delete, replace) that turn one into the other. `"sunday"` → `"saturday"` takes 3. Write `editDistance(a, b)`.

<details>
<summary>Solution</summary>

State: `edits[i][j]` = the edits to turn the first i characters of `a` into the first j of `b`. If the last characters are equal, they cost nothing. Otherwise, the last edit was one of three: replace, delete from `a`, insert into `a`.

```ts
function editDistance(a: string, b: string): number {
  const edits = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) edits[i][0] = i; // delete all i characters
  for (let j = 0; j <= b.length; j++) edits[0][j] = j; // insert all j characters
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        edits[i][j] = edits[i - 1][j - 1];
      } else {
        edits[i][j] = 1 + Math.min(
          edits[i - 1][j - 1], // replace a[i - 1] with b[j - 1]
          edits[i - 1][j],     // delete a[i - 1]
          edits[i][j - 1],     // insert b[j - 1]
        );
      }
    }
  }
  return edits[a.length][b.length];
}

console.log(editDistance('sunday', 'saturday')); // 3
console.log(editDistance('', 'abc'));            // 3
```

The base cases are not zeros: turning i characters into an empty string takes i deletions.

**How to recognize it:** two strings, and "the fewest changes", "how similar". The state is a prefix of each. **Complexity:** O(n · m) time and space.

</details>

### 3. Filling a backpack (medium)

You have items with a weight and a value, and a backpack that holds at most `capacity`. Each item can be taken once or not at all. What is the highest total value that fits? Weights `[1, 3, 4, 5]`, values `[1, 4, 5, 7]`, capacity 7 → 9 (the items of weight 3 and 4).

<details>
<summary>Solution</summary>

State: `best[i][w]` = the highest value using only the first i items, with capacity w. Item i − 1 is either left out (`best[i - 1][w]`) or taken, if it fits (`best[i - 1][w - weight] + value`).

```ts
function bestBackpack(weights: number[], values: number[], capacity: number): number {
  const n = weights.length;
  const best = Array.from({ length: n + 1 }, () => new Array<number>(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      best[i][w] = best[i - 1][w]; // leave item i - 1 out
      if (weights[i - 1] <= w) {
        best[i][w] = Math.max(best[i][w], best[i - 1][w - weights[i - 1]] + values[i - 1]);
      }
    }
  }
  return best[n][capacity];
}

console.log(bestBackpack([1, 3, 4, 5], [1, 4, 5, 7], 7)); // 9
```

Greedy by value per weight would take the item of weight 5 first (7 / 5 = 1.4), then the one of weight 1: value 8, not 9.

**How to recognize it:** choose a subset of items under a limit (weight, budget, time), to maximize a total. One dimension for the items, one for the limit. **Complexity:** O(n · capacity) time and space.

</details>

## Further reading

- [Dynamic programming 1D](../dynamic-programming-1d/): the recipe
- [Greedy](../greedy/)
