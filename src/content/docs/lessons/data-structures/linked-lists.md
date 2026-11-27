---
title: Linked lists
description: Nodes that point to the next one, reversing a list, and the fast and slow pointers technique.
sidebar:
  order: 4
---

## What and why

A **linked list** is a chain of nodes: each node holds a value and a reference to the next node. The last one points to `null`. The list itself is just the reference to the first node, the **head**.

| Operation | Array | Linked list |
|---|---|---|
| read the i-th element | O(1) | O(n): you walk from the head |
| add or remove at the front | O(n) | O(1) |
| add or remove after a node you already have | O(n) | O(1) |
| search a value | O(n) | O(n) |

Be honest about one thing: in JavaScript you will almost never write a linked list in real code. Arrays are faster in practice, because their elements sit next to each other in memory. Linked lists matter for two reasons: they come up often in interviews, as a test of careful work with references, and they are a piece of other structures (an LRU cache is a Map plus a doubly linked list).

## Minimal example

```ts
type ListNode = { value: number; next: ListNode | null };

function fromArray(values: number[]): ListNode | null {
  let head: ListNode | null = null;
  for (let i = values.length - 1; i >= 0; i--) head = { value: values[i], next: head };
  return head;
}

function toArray(head: ListNode | null): number[] {
  const values: number[] = [];
  for (let node = head; node !== null; node = node.next) values.push(node.value);
  return values;
}

const list = fromArray([1, 2, 3]);
console.log(toArray(list)); // [ 1, 2, 3 ]

// Add at the front: O(1), no element moves.
const longer: ListNode = { value: 0, next: list };
console.log(toArray(longer)); // [ 0, 1, 2, 3 ]
```

The `for` in `toArray` is the loop you will write in every list problem: start from the head, follow `next` until `null`.

## Reversing a list

The most common exercise, and the best practice in moving references. Walk the list and turn each arrow around:

```ts
function reverseList(head: ListNode | null): ListNode | null {
  let previous: ListNode | null = null;
  let current = head;
  while (current !== null) {
    const next = current.next; // save it before overwriting
    current.next = previous;   // turn the arrow around
    previous = current;
    current = next;
  }
  return previous; // the old tail is the new head
}

console.log(toArray(reverseList(fromArray([1, 2, 3, 4])))); // [ 4, 3, 2, 1 ]
```

When you work with references, draw the boxes and arrows on paper and update them line by line. In an interview, do it aloud.

## Fast and slow pointers

Two references walk the list at different speeds: `slow` one node per step, `fast` two. When `fast` reaches the end, `slow` is in the middle. If the list loops back on itself, `fast` will sooner or later catch up with `slow` from behind. Exercises 1 and 2 use this idea.

## Common mistakes

- **Losing the rest of the list.** Writing `current.next = previous` before saving `current.next` cuts the list off. Save first, then overwrite.
- **Forgetting `null`.** Every `node.next.value` can crash if `node.next` is `null`. Check the end in the loop condition: `while (fast !== null && fast.next !== null)`.
- **Special code for the head.** Adding or removing the first node often needs an `if` of its own. A **dummy node** before the head removes it (exercise 3).
- **Walking a list with a cycle.** `toArray` on a list that loops never ends. If cycles are possible, detect them first.

## Exercises

### 1. The middle node (easy)

Return the value of the middle node, walking the list only once. With an even number of nodes, return the second of the two middle ones. `1 → 2 → 3 → 4 → 5` → 3, `1 → 2 → 3 → 4` → 3.

<details>
<summary>Solution</summary>

```ts
function middleValue(head: ListNode): number {
  let slow = head;
  let fast: ListNode | null = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next!; // fast is ahead, so slow.next exists
    fast = fast.next.next;
  }
  return slow.value;
}

console.log(middleValue(fromArray([1, 2, 3, 4, 5])!)); // 3
console.log(middleValue(fromArray([1, 2, 3, 4])!));    // 3
```

The simple solution counts the nodes first, then walks to the half: two passes, also O(n), and fine to say first.

**How to recognize it:** "the middle", "the k-th from the end", "in one pass" on a list. Two pointers that move at different speeds, or with a fixed gap. **Complexity:** O(n) time, O(1) space.

</details>

### 2. Does the list loop? (medium)

A bug makes the last node of a list point back to an earlier node, so the list never ends. Write `hasCycle(head)` with O(1) extra space.

<details>
<summary>Solution</summary>

```ts
function hasCycle(head: ListNode | null): boolean {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) return true; // fast caught up from behind
  }
  return false; // fast reached the end: no cycle
}

const looped = fromArray([1, 2, 3, 4])!;
looped.next!.next!.next!.next = looped.next; // 4 points back to 2
console.log(hasCycle(looped));               // true
console.log(hasCycle(fromArray([1, 2, 3]))); // false
```

Inside the cycle, `fast` gets one node closer to `slow` at every step, so it cannot jump over it: they must meet. A Set of visited nodes also works, but uses O(n) space.

**How to recognize it:** "cycle", "loops", "never ends", with a limit on memory. **Complexity:** O(n) time, O(1) space.

</details>

### 3. Merge two sorted lists (medium)

Merge two sorted lists into one sorted list, reusing their nodes (no new nodes, except one helper).

<details>
<summary>Solution</summary>

A **dummy node** gives the result a fixed starting point, so attaching the first node is not a special case.

```ts
function mergeSorted(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy: ListNode = { value: 0, next: null };
  let tail = dummy;
  while (a !== null && b !== null) {
    if (a.value <= b.value) {
      tail.next = a;
      tail = a;
      a = a.next;
    } else {
      tail.next = b;
      tail = b;
      b = b.next;
    }
  }
  tail.next = a ?? b; // attach what is left of the longer list
  return dummy.next;
}

const merged = mergeSorted(fromArray([1, 4, 6]), fromArray([2, 3, 7, 8]));
console.log(toArray(merged).join(' '));                  // 1 2 3 4 6 7 8
console.log(toArray(mergeSorted(null, fromArray([5])))); // [ 5 ]
```

It is the same `merge` as in [merge sort](../../basics/recursion/), with references instead of indices.

**How to recognize it:** a new list built node by node, where the first node would need its own `if`. **Complexity:** O(n + m) time, O(1) extra space.

</details>

## Further reading

- [Stacks and queues](../stacks-and-queues/)
- [Visualgo: linked list](https://visualgo.net/en/list): watch insertions and removals step by step
