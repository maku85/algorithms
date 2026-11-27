---
title: Hash maps and sets
description: Lookups in O(1) with Map and Set, how they work inside, and the patterns they unlock.
sidebar:
  order: 2
---

## What and why

A **hash map** stores key → value pairs and finds a value from its key in O(1) on average. A **set** is the same idea with keys only: "have I seen this?". In JavaScript they are `Map` and `Set`.

They are the most useful tool in interviews: a large share of the problems become O(n) as soon as you remember things in a Map instead of searching an array again. The price is O(n) memory.

## Minimal example

```ts
// Count how many times each word appears.
function countWords(words: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  return counts;
}

console.log(countWords(['red', 'blue', 'red'])); // Map(2) { 'red' => 2, 'blue' => 1 }

// Find two prices that add up to the budget: remember the prices already seen.
function pairForBudget(prices: number[], budget: number): [number, number] | null {
  const seenAt = new Map<number, number>(); // price → its index
  for (let i = 0; i < prices.length; i++) {
    const j = seenAt.get(budget - prices[i]);
    if (j !== undefined) return [j, i];
    seenAt.set(prices[i], i);
  }
  return null;
}

console.log(pairForBudget([8, 3, 12, 5], 17)); // [ 2, 3 ]
console.log(pairForBudget([8, 3], 100));       // null
```

`pairForBudget` with two nested loops would be O(n²). With the Map, for each price we ask in O(1) "have I already seen the price that completes it?". It is O(n).

## How it works inside

```txt
key 'red'  →  hash function  →  a number, e.g. 7  →  bucket 7 of an internal array
```

A **hash function** turns the key into a number, which says in which slot (bucket) of an internal array the value goes. Reading the same key gives the same number, so the lookup goes straight to the slot: O(1).

Two keys can end up in the same bucket (a **collision**): the bucket then holds a small list. If everything ended up in one bucket, a lookup would be O(n), but good hash functions make it extremely rare. In interviews you say "O(1) on average".

## What counts as the same key

Numbers and strings are compared by value. Objects and arrays are compared **by reference**: another array with the same content is a different key.

```ts
const byArray = new Set<number[]>();
byArray.add([1, 2]);
console.log(byArray.has([1, 2])); // false

const byKey = new Set<string>();
byKey.add([1, 2].join(','));
console.log(byKey.has([1, 2].join(','))); // true
```

To use a pair (like a cell of a grid) as a key, turn it into a string: `` `${row},${col}` ``.

## Map or plain object?

Use `Map` when the keys come from data. A plain object `{}` has only string keys and inherits properties: `counts['constructor']` already exists before you write it. A `Map` has keys of any type, a `size`, and keeps the insertion order. Plain objects are fine for fixed, known keys (`{ name, age }`).

## Common mistakes

- **Forgetting the missing key.** `counts.get(word) + 1` is `NaN` the first time, because `get` returns `undefined`. Write `(counts.get(word) ?? 0) + 1`.
- **Arrays or objects as keys.** As shown above, they compare by reference. Use a string key.
- **Expecting sorted order.** `Map` and `Set` keep insertion order, not sorted order. Sort the keys when you need them sorted.
- **Using a Map when 26 counters are enough.** With only lowercase letters, an array of 26 numbers is simpler and faster (see [Arrays and strings](../arrays-and-strings/)).

## Exercises

### 1. First character that appears once (easy)

Return the first character of `text` that appears exactly once, or `null` if there is none. `"swiss"` → `"w"`.

<details>
<summary>Solution</summary>

```ts
function firstUnique(text: string): string | null {
  const counts = new Map<string, number>();
  for (const char of text) counts.set(char, (counts.get(char) ?? 0) + 1);
  for (const char of text) {
    if (counts.get(char) === 1) return char;
  }
  return null;
}

console.log(firstUnique('swiss')); // w
console.log(firstUnique('aabb'));  // null
```

Two passes: the first counts, the second looks for the first count of 1 **in the original order**. Looping over the Map would also work, because a Map keeps insertion order.

**How to recognize it:** "how many times", "appears once", "duplicates". Count first, decide after. **Complexity:** O(n) time, O(k) space, where k is the number of different characters.

</details>

### 2. Group the anagrams (medium)

Two words are anagrams if they use the same letters the same number of times. Group a list of words by anagram, in the order in which each group first appears.

<details>
<summary>Solution</summary>

All anagrams become the same string when their letters are sorted: use that as the key.

```ts
function groupAnagrams(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = [...word].sort().join('');
    const group = groups.get(key);
    if (group) group.push(word);
    else groups.set(key, [word]);
  }
  return [...groups.values()];
}

console.log(groupAnagrams(['night', 'stone', 'thing', 'notes', 'apple', 'onset']));
// expected output:
// [ [ 'night', 'thing' ], [ 'stone', 'notes', 'onset' ], [ 'apple' ] ]
```

**How to recognize it:** "group items that are equivalent". Find a **canonical key** that is the same for all equivalent items, and use it in a Map. **Complexity:** O(n · k log k) time, where k is the length of a word (the sort of each word); O(n · k) space.

</details>

### 3. Longest run of consecutive days (medium)

`days` contains the numbers of the days on which a user logged in, unsorted and maybe with repeats. Return the length of the longest run of consecutive days. `[10, 4, 20, 1, 3, 2, 11]` → 4 (days 1, 2, 3, 4). Do it in O(n), without sorting.

<details>
<summary>Solution</summary>

```ts
function longestRun(days: number[]): number {
  const present = new Set(days);
  let best = 0;
  for (const day of present) {
    if (present.has(day - 1)) continue; // not the start of a run
    let length = 1;
    while (present.has(day + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}

console.log(longestRun([10, 4, 20, 1, 3, 2, 11])); // 4
console.log(longestRun([5, 5, 5]));                // 1
console.log(longestRun([]));                       // 0
```

It looks O(n²) because of the `while` inside the `for`, but it is not: the `while` starts only from the first day of a run, so each day is visited by a `while` at most once. In total, O(n).

**How to recognize it:** "consecutive" with unsorted input and a request to avoid sorting. A Set answers "is the next one there?" in O(1). Sorting first (O(n log n)) is a good answer to mention before this one. **Complexity:** O(n) time, O(n) space.

</details>

## Further reading

- [Arrays and strings](../arrays-and-strings/)
- [MDN: Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
- [MDN: Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)
