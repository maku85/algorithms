---
title: BFS and DFS
description: The two ways to visit a graph, why BFS finds shortest paths, and flood fill on grids.
sidebar:
  order: 4
---

## What and why

To answer almost any question about a graph (is B reachable from A? how many separate groups? what is the shortest route?) you have to **visit** it: start from a node and reach every node connected to it, each one once. There are two orders to do it:

- **DFS** (depth-first search): follow one path as far as it goes, then come back and try the next branch. Written with recursion or with a [stack](../../data-structures/stacks-and-queues/).
- **BFS** (breadth-first search): first all the neighbors of the start, then their neighbors, and so on, in rings of growing distance. Written with a queue.

Both cost O(V + E): every node and every edge is looked at once. The difference is the **order**, and the order is what makes BFS find shortest paths.

## Minimal example

```ts
//   a — b
//   |   |
//   c — d — e
const network = new Map<string, string[]>([
  ['a', ['b', 'c']],
  ['b', ['a', 'd']],
  ['c', ['a', 'd']],
  ['d', ['b', 'c', 'e']],
  ['e', ['d']],
]);

function dfs(graph: Map<string, string[]>, start: string): string[] {
  const visited = new Set<string>();
  const order: string[] = [];
  function visit(node: string): void {
    if (visited.has(node)) return;
    visited.add(node);
    order.push(node);
    for (const next of graph.get(node) ?? []) visit(next);
  }
  visit(start);
  return order;
}

function bfs(graph: Map<string, string[]>, start: string): string[] {
  const visited = new Set([start]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) { // an index instead of shift()
    for (const next of graph.get(queue[head]) ?? []) {
      if (!visited.has(next)) {
        visited.add(next); // mark when it enters the queue, not when it leaves
        queue.push(next);
      }
    }
  }
  return queue; // everything that entered the queue, in visit order
}

console.log(dfs(network, 'a').join(' ')); // a b d c e
console.log(bfs(network, 'a').join(' ')); // a b c d e
```

DFS goes a → b → d, then from d it reaches c, and only at the end e. BFS takes the neighbors of a (b, c), then the nodes at distance 2 (d), then distance 3 (e).

The `visited` set is not optional: the graph has a cycle (a, b, d, c), and without it the visit would go around forever.

## Shortest path with BFS

In a graph **without weights**, BFS reaches the nodes in order of distance from the start. So the first time it reaches a node, it has found the shortest way there. On a grid, the number of moves from one cell to another:

```ts
type Cell = [number, number];

function shortestMoves(grid: string[], start: Cell, end: Cell): number {
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const distance = new Map<string, number>([[start.join(','), 0]]);
  const queue: Cell[] = [start];
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    const d = distance.get(`${r},${c}`)!;
    if (r === end[0] && c === end[1]) return d;
    for (const [dr, dc] of moves) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      const inside = nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length;
      if (!inside || grid[nr][nc] === '#' || distance.has(key)) continue;
      distance.set(key, d + 1); // the distance map is also the visited set
      queue.push([nr, nc]);
    }
  }
  return -1; // the end was never reached
}

const maze = [
  '..#.',
  '.#..',
  '...#',
  '#...',
];
console.log(shortestMoves(maze, [0, 0], [0, 3])); // 7
console.log(shortestMoves(maze, [0, 0], [3, 3])); // 6
console.log(shortestMoves(maze, [0, 0], [0, 2])); // -1
```

DFS would also find **a** path, but not necessarily the shortest one.

## Which one to use

| Question | Use |
|---|---|
| shortest path, fewest steps, nearest node (no weights) | BFS |
| "after how many rounds" with something spreading from several starts | BFS from all the starts at once (exercise 3) |
| is it reachable, how many groups, visit everything | either; DFS is shorter to write |
| all paths, combinations, undo choices | DFS ([backtracking](../backtracking/)) |

## Common mistakes

- **No visited set.** On a graph with cycles the visit never ends; on a grid, cells are visited many times.
- **Marking visited when a node leaves the queue.** Then the same node can enter the queue several times, from different neighbors. Mark it when it **enters**.
- **`shift()` for the queue.** It makes BFS O(n²) on big inputs. Use an index, as above.
- **Deep recursion.** A recursive DFS on a 1000 × 1000 grid can go a million calls deep and overflow the stack. For big inputs, use a loop with your own stack (exercise 1).
- **DFS for the shortest path.** It finds a path, often a long one. "Fewest steps" means BFS.

## Exercises

### 1. Can I get there? (easy)

Write `canReach(graph, from, to)` with a loop and your own stack instead of recursion. In `network`: a → e is reachable.

<details>
<summary>Solution</summary>

```ts
function canReach(graph: Map<string, string[]>, from: string, to: string): boolean {
  const visited = new Set([from]);
  const stack = [from];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node === to) return true;
    for (const next of graph.get(node) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        stack.push(next);
      }
    }
  }
  return false;
}

const islands = new Map<string, string[]>([['x', ['y']], ['y', ['x']], ['z', []]]);
console.log(canReach(network, 'a', 'e')); // true
console.log(canReach(islands, 'x', 'z')); // false
```

Swap the stack for a queue (an array read with an index) and the same code becomes a BFS.

**How to recognize it:** "is there a path", "are they connected". Any visit works; the iterative one never overflows. **Complexity:** O(V + E) time, O(V) space.

</details>

### 2. How many fields (medium)

A map is a grid of `#` (field) and `.` (water). Field cells that touch up, down, left or right belong to the same field. Count the fields.

```txt
##..
#..#
..##
#...
```

The answer here is 3.

<details>
<summary>Solution</summary>

Scan the grid. Each time you find a field cell not yet visited, it is a new field: count it, then visit the whole field so that its other cells are not counted again. This is called **flood fill**.

```ts
function countFields(grid: string[]): number {
  const visited = new Set<string>();
  function fill(r: number, c: number): void {
    const key = `${r},${c}`;
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return;
    if (grid[r][c] !== '#' || visited.has(key)) return;
    visited.add(key);
    fill(r - 1, c);
    fill(r + 1, c);
    fill(r, c - 1);
    fill(r, c + 1);
  }
  let fields = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === '#' && !visited.has(`${r},${c}`)) {
        fields++;
        fill(r, c);
      }
    }
  }
  return fields;
}

console.log(countFields(['##..', '#..#', '..##', '#...'])); // 3
console.log(countFields(['....']));                        // 0
```

**How to recognize it:** "how many groups", "connected regions", "islands". One visit per group, started from every cell not yet visited. **Complexity:** O(rows · cols) time and space.

</details>

### 3. How fast does the news spread (medium)

In a grid, `K` is a person who knows the news, `P` a person who does not, `.` an empty place. Every minute, each person who knows tells the people next to them (up, down, left, right). After how many minutes does everyone know? Return -1 if someone never will.

<details>
<summary>Solution</summary>

Start a BFS from **all** the `K` at once: put them all in the queue at distance 0. The rings of the BFS are then exactly the minutes.

```ts
function minutesToSpread(grid: string[]): number {
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const minute = new Map<string, number>();
  const queue: Cell[] = [];
  let waiting = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 'K') {
        minute.set(`${r},${c}`, 0);
        queue.push([r, c]);
      } else if (grid[r][c] === 'P') {
        waiting++;
      }
    }
  }
  let last = 0;
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    const m = minute.get(`${r},${c}`)!;
    for (const [dr, dc] of moves) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (grid[nr]?.[nc] !== 'P' || minute.has(key)) continue; // outside, empty, or already told
      minute.set(key, m + 1);
      last = m + 1;
      waiting--;
      queue.push([nr, nc]);
    }
  }
  return waiting === 0 ? last : -1;
}

console.log(minutesToSpread(['KPP', 'P.P', 'PPP'])); // 4
console.log(minutesToSpread(['K.P']));               // -1
```

`grid[nr]?.[nc]` returns `undefined` outside the grid, so one comparison checks the borders too.

**How to recognize it:** something that spreads one step per round from several places at once. **Multi-source BFS**: all the starting points in the queue at distance 0. **Complexity:** O(rows · cols) time and space.

</details>

## Further reading

- [Graphs](../../data-structures/graphs/): how to store the graph you visit
- [Trees](../../data-structures/trees/): pre-order is a DFS, level order is a BFS
- [Visualgo: graph traversal](https://visualgo.net/en/dfsbfs): DFS and BFS step by step
