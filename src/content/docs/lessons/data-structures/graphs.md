---
title: Graphs
description: Nodes and edges, how to store a graph (adjacency list, matrix), and grids seen as graphs.
sidebar:
  order: 7
---

## What and why

A **graph** is a set of **nodes** (also called vertices) connected by **edges**. Trees and linked lists are special graphs; a general graph can have cycles and nodes with any number of connections.

- **Undirected**: the edge goes both ways. Friendship: if Ana is a friend of Bo, Bo is a friend of Ana.
- **Directed**: the edge has a direction. Following on social media, "task A must come before task B".
- **Weighted**: each edge has a number. Distances on a road map, prices of flights.

Many interview problems are graphs in disguise: a maze, a network of computers, dependencies between packages, a chessboard. The first step is to see the graph; the second is to store it well. Visiting it (BFS, DFS) is the subject of the [BFS and DFS](../../patterns/bfs-and-dfs/) lesson.

## Minimal example

Graphs usually arrive as a list of edges. To work with them, turn the list into an **adjacency list**: for each node, the list of its neighbors.

```ts
type Edge = [string, string];

function buildGraph(edges: Edge[]): Map<string, string[]> {
  const graph = new Map<string, string[]>();
  for (const [a, b] of edges) {
    if (!graph.has(a)) graph.set(a, []);
    if (!graph.has(b)) graph.set(b, []);
    graph.get(a)!.push(b);
    graph.get(b)!.push(a); // undirected: store both directions
  }
  return graph;
}

const friends = buildGraph([['ana', 'bo'], ['ana', 'cy'], ['bo', 'cy'], ['cy', 'dan']]);
console.log(friends.get('cy')); // [ 'ana', 'bo', 'dan' ]
console.log(friends.size);      // 4
```

For a directed graph, remove the second `push`: the edge `[a, b]` goes only from `a` to `b`.

## Adjacency list or matrix?

The other common form is the **adjacency matrix**: a table where `matrix[i][j]` is 1 if there is an edge from node `i` to node `j`.

```ts
// The same friends as a matrix, with ana, bo, cy, dan numbered 0 to 3.
const matrix = [
  [0, 1, 1, 0],
  [1, 0, 1, 0],
  [1, 1, 0, 1],
  [0, 0, 1, 0],
];
console.log(matrix[0][3] === 1); // false: ana and dan are not friends
```

With V nodes and E edges:

| | Adjacency list | Matrix |
|---|---|---|
| memory | O(V + E) | O(V²) |
| "is there an edge from a to b?" | O(neighbors of a) | O(1) |
| visit all the neighbors of a | O(neighbors of a) | O(V) |

Real graphs are usually **sparse**: each node has a few edges, far fewer than V. That is why the adjacency list is the default. Use a matrix only when the graph is small or almost every pair is connected.

## Grids are graphs

A grid (a maze, a map, an image) is a graph you do not need to build: each cell is a node, and its neighbors are the cells up, down, left and right. You only need a function that lists them, staying inside the borders:

```ts
const steps = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // up, down, left, right

function gridNeighbors(grid: string[], row: number, col: number): [number, number][] {
  const result: [number, number][] = [];
  for (const [dr, dc] of steps) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length) result.push([r, c]);
  }
  return result;
}

const maze = [
  '..#',
  '.#.',
  '...',
];
console.log(gridNeighbors(maze, 0, 0)); // [ [ 1, 0 ], [ 0, 1 ] ]
console.log(gridNeighbors(maze, 1, 1).length); // 4
```

When a problem talks about cells, rooms, islands or paths on a board, think "graph".

## Weighted graphs

With weights, store the weight next to each neighbor: `Map<string, { to: string; weight: number }[]>`. The shortest path in a weighted graph is found with **Dijkstra's algorithm**, which uses a [heap](../heaps/) to always continue from the closest node not yet visited. It is rarely asked in interviews for junior and mid roles, and is not covered here; the shortest path **without** weights is a BFS, covered in the [BFS and DFS](../../patterns/bfs-and-dfs/) lesson.

## Common mistakes

- **Forgetting the other direction.** In an undirected graph, an edge stored only once makes half of the paths disappear.
- **Forgetting the nodes without edges.** A node that appears in no edge is not in the Map. If the problem gives a list of nodes, add them all first.
- **No "visited" set.** Unlike trees, graphs can have cycles: a visit without a record of the visited nodes runs forever.
- **Off the edge of the grid.** Check the borders before reading `grid[r][c]`: `grid[-1]` is `undefined`, and reading `[c]` on it crashes.
- **Rows and columns swapped.** Decide once that the first index is the row (`grid[row][col]`) and keep it everywhere.

## Exercises

### 1. The most connected person (easy)

Given a list of friendships, return the person with the most friends. If two people tie, return the one that comes first in the list of edges.

<details>
<summary>Solution</summary>

You do not even need the neighbors, only their count: the **degree** of each node.

```ts
function mostConnected(edges: Edge[]): string {
  const degree = new Map<string, number>();
  for (const [a, b] of edges) {
    degree.set(a, (degree.get(a) ?? 0) + 1);
    degree.set(b, (degree.get(b) ?? 0) + 1);
  }
  let best = '';
  let bestDegree = -1;
  for (const [person, d] of degree) {
    if (d > bestDegree) {
      best = person;
      bestDegree = d;
    }
  }
  return best;
}

console.log(mostConnected([['ana', 'bo'], ['ana', 'cy'], ['bo', 'cy'], ['cy', 'dan']])); // cy
```

The tie rule works because a Map keeps insertion order and the comparison is `>`, not `>=`.

**How to recognize it:** a question about the number of connections of each node, not about paths. **Complexity:** O(E) time, O(V) space.

</details>

### 2. The account everyone follows (medium)

In a group of `n` people numbered from 1 to `n`, the pair `[a, b]` means "a follows b". Find the person who is followed by **all** the others and follows **nobody**. Return -1 if there is no such person.

<details>
<summary>Solution</summary>

It is a directed graph. Count, for each person, the edges coming in (followers) and going out (people followed).

```ts
function findFollowedByAll(n: number, follows: [number, number][]): number {
  const followers = new Array<number>(n + 1).fill(0); // index 0 unused
  const following = new Array<number>(n + 1).fill(0);
  for (const [a, b] of follows) {
    following[a]++;
    followers[b]++;
  }
  for (let person = 1; person <= n; person++) {
    if (followers[person] === n - 1 && following[person] === 0) return person;
  }
  return -1;
}

console.log(findFollowedByAll(4, [[1, 3], [2, 3], [4, 3]]));         // 3
console.log(findFollowedByAll(4, [[1, 3], [2, 3], [4, 3], [3, 1]])); // -1
```

**How to recognize it:** a directed relation, and a node defined by how many edges enter and leave it. **Complexity:** O(n + E) time, O(n) space.

</details>

### 3. How long is the fence (medium)

A map is a grid of `#` (field) and `.` (water). The field cells form one piece. A fence goes along every side of a field cell that touches water or the border of the map. How long is the fence, counting one unit per cell side?

```txt
.#..
###.
.#..
```

The answer here is 12.

<details>
<summary>Solution</summary>

Each field cell has 4 sides. Each side shared with another field cell needs no fence.

```ts
function fenceLength(grid: string[]): number {
  let length = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== '#') continue;
      length += 4;
      for (const [nr, nc] of gridNeighbors(grid, r, c)) {
        if (grid[nr][nc] === '#') length--; // a side shared with field
      }
    }
  }
  return length;
}

console.log(fenceLength(['.#..', '###.', '.#..'])); // 12
console.log(fenceLength(['#']));                    // 4
```

No visit is needed: each cell only looks at its four neighbors. `gridNeighbors` already drops the cells outside the map, so sides on the border are counted as fence.

**How to recognize it:** a grid and a property of each cell that depends only on its neighbors. Use the neighbor function, and keep BFS/DFS for questions about connected regions or paths. **Complexity:** O(rows · cols) time, O(1) extra space.

</details>

## Further reading

- [Trees](../trees/)
- [Heaps](../heaps/)
- [Visualgo: graph data structures](https://visualgo.net/en/graphds): the same graph as a matrix, an adjacency list and an edge list
