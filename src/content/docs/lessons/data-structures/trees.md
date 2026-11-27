---
title: Trees
description: Binary trees, the four ways to visit them, and binary search trees.
sidebar:
  order: 5
---

## What and why

A **tree** is a structure of nodes where each node has children, and every node except the top one, the **root**, has exactly one parent. A node with no children is a **leaf**. The **height** is the number of levels. Folders on a disk, the HTML of a page and a company org chart are trees.

In a **binary tree** each node has at most two children, `left` and `right`. It is the kind used in almost every interview problem. Most of them are solved with [recursion](../../basics/recursion/): the answer for a node is built from the answers of its two children.

## Minimal example

```ts
type TreeNode = { value: number; left: TreeNode | null; right: TreeNode | null };

function leaf(value: number): TreeNode {
  return { value, left: null, right: null };
}

//        8
//      /   \
//     3     10
//    / \      \
//   1   6      14
const root: TreeNode = {
  value: 8,
  left: { value: 3, left: leaf(1), right: leaf(6) },
  right: { value: 10, left: null, right: leaf(14) },
};

function height(node: TreeNode | null): number {
  if (node === null) return 0;
  return 1 + Math.max(height(node.left), height(node.right));
}

console.log(height(root)); // 3
```

## Four ways to visit a tree

The three **depth-first** visits go down a branch to the end before moving on. They differ only in **when** the node itself is handled: before its children (pre-order), between them (in-order) or after them (post-order).

```ts
function preorder(node: TreeNode | null, out: number[] = []): number[] {
  if (node === null) return out;
  out.push(node.value);
  preorder(node.left, out);
  preorder(node.right, out);
  return out;
}

function inorder(node: TreeNode | null, out: number[] = []): number[] {
  if (node === null) return out;
  inorder(node.left, out);
  out.push(node.value);
  inorder(node.right, out);
  return out;
}

function postorder(node: TreeNode | null, out: number[] = []): number[] {
  if (node === null) return out;
  postorder(node.left, out);
  postorder(node.right, out);
  out.push(node.value);
  return out;
}

console.log(preorder(root));  // [ 8, 3, 1, 6, 10, 14 ]
console.log(inorder(root));   // [ 1, 3, 6, 8, 10, 14 ]
console.log(postorder(root)); // [ 1, 6, 3, 14, 10, 8 ]
```

The fourth is **breadth-first** (BFS), or level order: all the nodes of a level, then the next level. It works like a [queue](../stacks-and-queues/): here each level is an array, and the children of one level become the next one.

```ts
function levels(start: TreeNode | null): number[][] {
  const result: number[][] = [];
  let current = start === null ? [] : [start];
  while (current.length > 0) {
    result.push(current.map((node) => node.value));
    const next: TreeNode[] = [];
    for (const node of current) {
      if (node.left !== null) next.push(node.left);
      if (node.right !== null) next.push(node.right);
    }
    current = next;
  }
  return result;
}

console.log(levels(root)); // [ [ 8 ], [ 3, 10 ], [ 1, 6, 14 ] ]
```

Which one to use? Post-order when a node needs the results of its children (height, sizes). Pre-order to copy or print a tree from the top. Level order for "per level" questions and for the node closest to the root.

## Binary search trees

The tree above has a rule: for every node, all the values on the left are smaller and all the values on the right are bigger. That is a **binary search tree** (BST). Searching follows a single path from the root, like guessing a number with "higher" or "lower":

```ts
function contains(start: TreeNode | null, target: number): boolean {
  let node = start;
  while (node !== null) {
    if (target === node.value) return true;
    node = target < node.value ? node.left : node.right;
  }
  return false;
}

function insert(node: TreeNode | null, value: number): TreeNode {
  if (node === null) return leaf(value);
  if (value < node.value) node.left = insert(node.left, value);
  else node.right = insert(node.right, value);
  return node;
}

console.log(contains(root, 6), contains(root, 7)); // true false

let balanced: TreeNode | null = null;
for (const value of [4, 2, 6, 1, 3, 5, 7]) balanced = insert(balanced, value);
let skewed: TreeNode | null = null;
for (const value of [1, 2, 3, 4, 5, 6, 7]) skewed = insert(skewed, value);
console.log(height(balanced), height(skewed)); // 3 7
```

Search and insert cost O(h), where h is the height. With the same seven values, the order of insertion decides everything: a **balanced** tree has height about log n, so O(log n); inserting values already sorted gives a tree that is really a linked list, so O(n). Real libraries use self-balancing trees (red-black, AVL) that rotate nodes to stay balanced. You will not need to write one, but you should know they exist. JavaScript has no built-in sorted tree.

Notice also that **in-order on a BST gives the values sorted**: `[1, 3, 6, 8, 10, 14]` above.

## Common mistakes

- **Forgetting the empty tree.** Every recursive function on a tree starts with `if (node === null)`. Decide what an empty tree returns (0, an empty array, `true`).
- **Checking a BST only against the children.** Each node must be compared with **all** its ancestors, not just its parent (exercise 2).
- **Assuming O(log n).** That holds only if the tree is balanced. Unless the problem says so, the worst case is O(n).
- **Recursion depth.** A skewed tree with 100,000 nodes overflows the stack. For very deep trees, use a loop with your own stack.

## Exercises

### 1. Count the leaves (easy)

Write `countLeaves(node)`. The tree `root` above has 3 leaves: 1, 6 and 14.

<details>
<summary>Solution</summary>

```ts
function countLeaves(node: TreeNode | null): number {
  if (node === null) return 0;
  if (node.left === null && node.right === null) return 1;
  return countLeaves(node.left) + countLeaves(node.right);
}

console.log(countLeaves(root)); // 3
console.log(countLeaves(null)); // 0
```

**How to recognize it:** a question about the whole tree whose answer is a sum of the answers of the two subtrees. **Complexity:** O(n) time, O(h) stack space.

</details>

### 2. Is it really a BST? (medium)

Write `isBST(node)`. Careful: in the tree below every node is correct compared with its children, but it is **not** a BST, because 4 is in the right subtree of 5.

```txt
    5
   / \
  3   8
     /
    4
```

<details>
<summary>Solution</summary>

Pass down the range of values each node is allowed to have. Going left, the current value becomes the maximum; going right, it becomes the minimum.

```ts
function isBST(node: TreeNode | null, min = -Infinity, max = Infinity): boolean {
  if (node === null) return true;
  if (node.value <= min || node.value >= max) return false;
  return isBST(node.left, min, node.value) && isBST(node.right, node.value, max);
}

const tricky: TreeNode = {
  value: 5,
  left: leaf(3),
  right: { value: 8, left: leaf(4), right: null },
};

console.log(isBST(root));   // true
console.log(isBST(tricky)); // false
```

Another correct solution: an in-order visit must give strictly increasing values.

**How to recognize it:** a rule that involves a node and all its ancestors. Pass the constraint down as parameters. **Complexity:** O(n) time, O(h) stack space.

</details>

### 3. Closest common ancestor in a BST (medium)

Given two values present in a BST, return the value of their closest common ancestor: the deepest node that has both in its subtree (a node counts as its own ancestor). In `root`: 1 and 6 → 3, 1 and 14 → 8, 10 and 14 → 10. Use the BST rule to avoid visiting the whole tree.

<details>
<summary>Solution</summary>

From the root: if both values are smaller, the answer is on the left; if both are bigger, it is on the right. Otherwise they split here (or one of them is this node), and this is the answer.

```ts
function commonAncestor(start: TreeNode, a: number, b: number): number {
  let node: TreeNode | null = start;
  while (node !== null) {
    if (a < node.value && b < node.value) node = node.left;
    else if (a > node.value && b > node.value) node = node.right;
    else return node.value;
  }
  throw new Error('values not in the tree');
}

console.log(commonAncestor(root, 1, 6));   // 3
console.log(commonAncestor(root, 1, 14));  // 8
console.log(commonAncestor(root, 10, 14)); // 10
```

**How to recognize it:** a BST and a question about where values are. Each comparison throws away half of the tree, as in a search. **Complexity:** O(h) time, O(1) space.

</details>

## Further reading

- [Recursion and divide and conquer](../../basics/recursion/)
- [Visualgo: binary search tree](https://visualgo.net/en/bst): insertions, searches and rotations step by step
