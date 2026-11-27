---
title: Backtracking
description: Building every solution one choice at a time, undoing the choice to try the next, and cutting branches that cannot work.
sidebar:
  order: 5
---

## What and why

Some problems ask for **all** the possibilities: all the subsets, all the orders, all the ways to reach a sum, a placement that respects some rules. There is no shortcut: you have to try them. **Backtracking** tries them in an orderly way: make a choice, go on with the rest, then **undo** the choice and try the next one.

It is a [DFS](../bfs-and-dfs/) on a tree that is never built: the tree of choices. Each level is a decision, each path from the root to a leaf is one candidate solution.

Backtracking is exponential, O(2ⁿ) or O(n!). That is fine when the input is small: if a problem says n ≤ 15 or n ≤ 20, it is often a hint that this is what they expect.

## Minimal example

All the subsets of `[1, 2, 3]`. For each element there are two choices: leave it out, or take it.

```txt
                      []
            leave 1 /    \ take 1
                 []        [1]
         leave 2 / \       / \
              []   [2]  [1]   [1,2]
             / \   / \   / \   / \
            [] [3] ...            [1,2,3]
```

```ts
function subsets(items: number[]): number[][] {
  const result: number[][] = [];
  const current: number[] = [];
  function explore(index: number): void {
    if (index === items.length) {
      result.push([...current]); // a copy: current keeps changing
      return;
    }
    explore(index + 1);          // choice 1: leave items[index] out
    current.push(items[index]);  // choice 2: take it...
    explore(index + 1);
    current.pop();               // ...and undo, so the caller finds current as it left it
  }
  explore(0);
  return result;
}

console.log(JSON.stringify(subsets([1, 2, 3]))); // [[],[3],[2],[2,3],[1],[1,3],[1,2],[1,2,3]]
```

There are 2³ = 8 subsets, and each one is copied in O(n): O(2ⁿ · n).

## The template

Almost every backtracking solution has this shape:

```ts nocheck
function explore(state) {
  if (state is a complete solution) {
    save a copy of it;
    return;
  }
  for (const choice of the choices still possible) {
    if (choice cannot lead to a solution) continue; // pruning
    apply the choice;
    explore(state);
    undo the choice;
  }
}
```

All the orders (permutations) of a few letters, with the same shape:

```ts
function permutations(letters: string[]): string[] {
  const result: string[] = [];
  const current: string[] = [];
  const used = new Array<boolean>(letters.length).fill(false);
  function explore(): void {
    if (current.length === letters.length) {
      result.push(current.join(''));
      return;
    }
    for (let i = 0; i < letters.length; i++) {
      if (used[i]) continue;
      used[i] = true;              // choose
      current.push(letters[i]);
      explore();                   // explore
      current.pop();               // undo
      used[i] = false;
    }
  }
  explore();
  return result;
}

console.log(permutations(['a', 'b', 'c']).join(' ')); // abc acb bac bca cab cba
```

n letters have n! orders: 3 letters give 6, 10 letters already give 3,628,800.

## Pruning

The power of backtracking is **pruning**: as soon as a partial solution cannot be completed, stop exploring that branch. A whole subtree of choices is skipped with one `if`. Exercises 2 and 3 show it: without pruning they would try every possibility; with it, most branches end after a few steps.

## Common mistakes

- **Saving `current` instead of a copy.** `result.push(current)` saves the same array every time; when the search ends, it is empty, and so is every "result". Save `[...current]`.
- **Forgetting to undo.** Every `push` needs its `pop`, every `add` its `delete`, in the reverse order. Otherwise a choice leaks into the next branches.
- **Duplicate answers.** If the input has repeated values, the same answer comes out several times. Sort the input and skip a value equal to the previous one at the same level.
- **Backtracking when you only need a count or a best value.** If the problem asks "how many ways" or "the minimum", and the same subproblems come back, [dynamic programming](../dynamic-programming-1d/) is usually much faster.

## Exercises

### 1. No two 1s in a row (easy)

List all the strings of `n` binary digits that never have two `1` next to each other. `n = 3` → `000 001 010 100 101`.

<details>
<summary>Solution</summary>

```ts
function noAdjacentOnes(n: number): string[] {
  const result: string[] = [];
  function explore(current: string): void {
    if (current.length === n) {
      result.push(current);
      return;
    }
    explore(current + '0');
    if (!current.endsWith('1')) explore(current + '1'); // pruning: no "11"
  }
  explore('');
  return result;
}

console.log(noAdjacentOnes(3).join(' ')); // 000 001 010 100 101
```

Strings cannot change, so `current + '0'` is already a new value: there is nothing to undo. With an array, you would need `push` and `pop`.

**How to recognize it:** "list all the…" with a rule on neighbors. Build one character at a time and check the rule before adding. **Complexity:** at most O(2ⁿ · n) time; O(n) depth.

</details>

### 2. Picks that add up to a target (medium)

From a list of different positive numbers, list every group (each number used at most once) that adds up to `target`. `[2, 3, 5, 7]` with `target = 10` → `[2, 3, 5]` and `[3, 7]`.

<details>
<summary>Solution</summary>

Choose the next number from a position onward, so that every group is built in increasing order and never comes out twice. With the numbers sorted, as soon as one is too big, all the following ones are too big as well: `break`.

```ts
function picksToTarget(input: number[], target: number): number[][] {
  const nums = [...input].sort((a, b) => a - b);
  const result: number[][] = [];
  const current: number[] = [];
  function explore(start: number, remaining: number): void {
    if (remaining === 0) {
      result.push([...current]);
      return;
    }
    for (let i = start; i < nums.length; i++) {
      if (nums[i] > remaining) break; // pruning: the rest are even bigger
      current.push(nums[i]);
      explore(i + 1, remaining - nums[i]);
      current.pop();
    }
  }
  explore(0, target);
  return result;
}

console.log(JSON.stringify(picksToTarget([2, 3, 5, 7], 10))); // [[2,3,5],[3,7]]
console.log(JSON.stringify(picksToTarget([4, 6], 5)));        // []
```

**How to recognize it:** "all the combinations" with a sum, and a small input. `start` avoids the same group in different orders; sorting enables the `break`. **Complexity:** O(2ⁿ · n) in the worst case, much less with pruning.

</details>

### 3. Queens that do not attack each other (medium)

On an `n × n` chessboard, place `n` queens so that no two share a row, a column or a diagonal. In how many ways can you do it? `n = 4` → 2, `n = 6` → 4.

<details>
<summary>Solution</summary>

One queen per row, so the choice at each level is the column. Three sets remember the columns and the two kinds of diagonals already taken: on one diagonal `row - col` is the same for every cell, on the other `row + col` is.

```ts
function countQueens(n: number): number {
  const columns = new Set<number>();
  const diagonals = new Set<number>();     // row - col
  const antiDiagonals = new Set<number>(); // row + col
  let count = 0;
  function place(row: number): void {
    if (row === n) {
      count++;
      return;
    }
    for (let col = 0; col < n; col++) {
      if (columns.has(col) || diagonals.has(row - col) || antiDiagonals.has(row + col)) continue;
      columns.add(col);
      diagonals.add(row - col);
      antiDiagonals.add(row + col);
      place(row + 1);
      columns.delete(col);
      diagonals.delete(row - col);
      antiDiagonals.delete(row + col);
    }
  }
  place(0);
  return count;
}

console.log(countQueens(4)); // 2
console.log(countQueens(6)); // 4
```

Checking a cell is O(1) thanks to the sets. Without pruning there would be nⁿ placements to try; with it, most rows end after a few columns.

**How to recognize it:** placing pieces under rules that forbid some combinations. One decision per level, and constraints checked before each choice. **Complexity:** below O(n!) time, O(n) space.

</details>

## Further reading

- [Recursion and divide and conquer](../../basics/recursion/)
- [BFS and DFS](../bfs-and-dfs/)
