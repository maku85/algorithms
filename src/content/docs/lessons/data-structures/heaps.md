---
title: Heaps
description: Priority queues, how a heap keeps the smallest item on top in O(log n), and the top-k pattern.
sidebar:
  order: 6
---

## What and why

Sometimes you do not need everything sorted: you only need, again and again, **the smallest** (or the biggest, or the most urgent) item, while new items keep arriving. That is a **priority queue**, and a **heap** is the usual way to build one.

| Operation | Sorted array | Heap |
|---|---|---|
| look at the top item | O(1) | O(1) |
| add an item | O(n): elements move to make room | O(log n) |
| remove the top item | O(n) or O(1), depending on the end | O(log n) |

Heaps are behind task schedulers, Dijkstra's shortest path, and the interview problems with "the k smallest", "the k most frequent", "merge k sorted lists". JavaScript has **no built-in heap**, so in an interview you may have to write one: the class below is about 40 lines.

## How it works

A heap is a binary tree with one rule: **every parent comes before its children** (in a min-heap: it is smaller or equal). So the top item is always at the root. Siblings have no order between them.

The tree is stored in a plain array, level by level, with no references:

```txt
        1            index:  0  1  2  3  4
      /   \          value: [1, 2, 8, 5, 3]
     2     8
    / \              children of i:  2i + 1 and 2i + 2
   5   3             parent of i:    floor((i - 1) / 2)
```

- **push**: put the new item at the end of the array, then swap it with its parent while it should come before it ("sift up").
- **pop**: take the root, move the last item to the root, then swap it with its smaller child while needed ("sift down").

Both walk one path of the tree, and the tree is always balanced, so its height is log n: O(log n).

## Minimal example

```ts
class Heap<T> {
  #items: T[] = [];
  #before: (a: T, b: T) => boolean; // true if a must come out before b

  constructor(before: (a: T, b: T) => boolean) {
    this.#before = before;
  }

  get size(): number {
    return this.#items.length;
  }

  peek(): T | undefined {
    return this.#items[0];
  }

  push(item: T): void {
    const items = this.#items;
    items.push(item);
    let i = items.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!this.#before(items[i], items[parent])) break;
      [items[i], items[parent]] = [items[parent], items[i]];
      i = parent;
    }
  }

  pop(): T | undefined {
    const items = this.#items;
    if (items.length === 0) return undefined;
    const top = items[0];
    const last = items.pop()!;
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      while (true) {
        const left = 2 * i + 1;
        const right = left + 1;
        let first = i;
        if (left < items.length && this.#before(items[left], items[first])) first = left;
        if (right < items.length && this.#before(items[right], items[first])) first = right;
        if (first === i) break;
        [items[i], items[first]] = [items[first], items[i]];
        i = first;
      }
    }
    return top;
  }
}

const minHeap = new Heap<number>((a, b) => a < b);
for (const n of [5, 1, 8, 3, 2]) minHeap.push(n);
console.log(minHeap.peek()); // 1

const inOrder: number[] = [];
while (minHeap.size > 0) inOrder.push(minHeap.pop()!);
console.log(inOrder); // [ 1, 2, 3, 5, 8 ]

// The same class with objects: the most urgent task first.
type Task = { title: string; priority: number };
const urgentFirst = new Heap<Task>((a, b) => a.priority > b.priority);
urgentFirst.push({ title: 'reply to email', priority: 1 });
urgentFirst.push({ title: 'fix outage', priority: 5 });
urgentFirst.push({ title: 'review code', priority: 3 });
console.log(urgentFirst.pop()!.title); // fix outage
```

The `before` function decides the kind of heap: `a < b` gives a min-heap, `a > b` a max-heap, and with objects you compare the field you care about.

## Common mistakes

- **Sorting again after every insert.** `items.push(x); items.sort(...)` is O(n log n) per insert. With many inserts and removals, a heap is much faster.
- **Thinking the array is sorted.** `[1, 2, 8, 5, 3]` is a valid heap. Only the first item is guaranteed; to get all of them in order, pop them one by one.
- **The wrong kind of heap for top-k.** To keep the k **largest** items, use a **min**-heap of size k: its top is the smallest of the k, the first one to throw away when a bigger item arrives (exercise 1).
- **Writing a heap when sorting is enough.** If all the data is there from the start and you need it all in order, `sort` is simpler. A heap pays off when items keep arriving, or when you need only the first k.

## Exercises

### 1. The k-th largest (easy)

Return the k-th largest number of an array. `[3, 9, 1, 7, 5]` with `k = 2` → 7. Sorting gives O(n log n); do it in O(n log k), which is better when k is small.

<details>
<summary>Solution</summary>

```ts
function kthLargest(numbers: number[], k: number): number {
  const topK = new Heap<number>((a, b) => a < b); // min-heap of the k largest so far
  for (const n of numbers) {
    topK.push(n);
    if (topK.size > k) topK.pop(); // throw away the smallest
  }
  return topK.peek()!;
}

console.log(kthLargest([3, 9, 1, 7, 5], 2)); // 7
console.log(kthLargest([3, 9, 1, 7, 5], 1)); // 9
```

**How to recognize it:** "the k largest", "the k closest", "the k most frequent". Keep a heap of size k, with the **opposite** order of what you want. **Complexity:** O(n log k) time, O(k) space.

</details>

### 2. Merge k sorted arrays (medium)

Merge several sorted arrays into one sorted array. With k arrays and n numbers in total, do it in O(n log k).

<details>
<summary>Solution</summary>

The next number of the result is always the smallest among the **current heads** of the arrays. Keep those heads in a min-heap: one entry per array, with the position it came from.

```ts
type Head = { value: number; list: number; index: number };

function mergeSortedArrays(lists: number[][]): number[] {
  const heads = new Heap<Head>((a, b) => a.value < b.value);
  lists.forEach((list, i) => {
    if (list.length > 0) heads.push({ value: list[0], list: i, index: 0 });
  });
  const result: number[] = [];
  while (heads.size > 0) {
    const { value, list, index } = heads.pop()!;
    result.push(value);
    const next = index + 1;
    if (next < lists[list].length) heads.push({ value: lists[list][next], list, index: next });
  }
  return result;
}

console.log(mergeSortedArrays([[1, 4, 9], [2, 3], [5, 6, 7]]).join(' ')); // 1 2 3 4 5 6 7 9
```

**How to recognize it:** several sorted sources, and you always need the smallest current item among them. **Complexity:** O(n log k) time, because the heap never holds more than k entries; O(k) space besides the result.

</details>

### 3. Running median (medium)

Numbers arrive one at a time. After each one, return the median of all the numbers seen so far (with an even count, the average of the two middle ones). `[5, 15, 1, 3]` → `[5, 10, 5, 4]`.

<details>
<summary>Solution</summary>

Split the numbers into two halves: a **max**-heap with the smaller half and a **min**-heap with the bigger half. Their tops are the two middle numbers. After each insert, move one item across if the sizes differ by more than one.

```ts
function runningMedians(stream: number[]): number[] {
  const low = new Heap<number>((a, b) => a > b);  // max-heap: the smaller half
  const high = new Heap<number>((a, b) => a < b); // min-heap: the bigger half
  const medians: number[] = [];
  for (const x of stream) {
    if (low.size === 0 || x <= low.peek()!) low.push(x);
    else high.push(x);
    // keep low the same size as high, or one bigger
    if (low.size > high.size + 1) high.push(low.pop()!);
    else if (high.size > low.size) low.push(high.pop()!);
    medians.push(low.size > high.size ? low.peek()! : (low.peek()! + high.peek()!) / 2);
  }
  return medians;
}

console.log(runningMedians([5, 15, 1, 3])); // [ 5, 10, 5, 4 ]
```

Sorting after each number would be O(n log n) per number. The two heaps give O(log n) per number.

**How to recognize it:** "median", "middle", with data that keeps arriving. **Complexity:** O(log n) per number, O(n) space.

</details>

## Further reading

- [Trees](../trees/)
- [Visualgo: binary heap](https://visualgo.net/en/heap): watch sift up and sift down step by step
