---
title: Two pointers
description: Two indices that move through an array to replace a nested loop, from the two ends or in the same direction.
sidebar:
  order: 1
---

## What and why

Many problems on arrays look like "check every pair": two nested loops, O(n²). The **two pointers** pattern uses two indices that move through the array, each one only forward (or only backward), so together they take at most n steps: O(n).

It comes in two shapes:

- **From the two ends, toward the middle.** Works when the array is **sorted** (or when the problem is symmetric, like a palindrome).
- **Same direction, different speeds.** One index reads, the other writes; used to change an array in place. The fast and slow pointers of [linked lists](../../data-structures/linked-lists/) are a cousin of this one.

## Minimal example

In a sorted array, find two numbers that add up to a target.

```ts
function pairInSorted(sorted: number[], target: number): [number, number] | null {
  let left = 0;
  let right = sorted.length - 1;
  while (left < right) {
    const sum = sorted[left] + sorted[right];
    if (sum === target) return [left, right];
    if (sum < target) left++; // too small: we need a bigger number on the left
    else right--;             // too big: we need a smaller number on the right
  }
  return null;
}

console.log(pairInSorted([1, 3, 4, 6, 9], 13)); // [ 2, 4 ]
console.log(pairInSorted([1, 3, 4, 6, 9], 2));  // null
```

Why is it safe to throw away `sorted[left]` when the sum is too small? Because `sorted[right]` is the biggest number still available: if even with it the sum is too small, `sorted[left]` cannot be part of any pair. Each step rules out one number for good.

Compare with the [hash map](../../data-structures/hash-maps-and-sets/) solution: O(n) time and O(n) space, on any array. Here it is O(n) time and **O(1)** space, but only because the array is sorted.

## Same direction: read and write

Remove the duplicates from a sorted array, in place. `read` looks at every element; `write` marks where the next element to keep goes.

```ts
function dedupeSorted(items: number[]): void {
  let write = 0;
  for (let read = 0; read < items.length; read++) {
    if (read === 0 || items[read] !== items[read - 1]) {
      items[write] = items[read];
      write++;
    }
  }
  items.length = write; // cut off the leftovers
}

const sortedIds = [1, 1, 2, 4, 4, 4, 5];
dedupeSorted(sortedIds);
console.log(sortedIds); // [ 1, 2, 4, 5 ]
```

`write` never passes `read`, so we never overwrite an element we still have to read.

## Common mistakes

- **Using the ends on an unsorted array.** The "too small, move left" reasoning works only if the array is sorted. If it is not, sorting costs O(n log n) and loses the original positions: a Map may be better.
- **`left <= right` instead of `left < right`.** With `<=`, the two pointers can land on the same element and use it twice.
- **Moving the wrong pointer.** Before writing `left++` or `right--`, say why that element can be thrown away. If you cannot say it, the algorithm is probably wrong.
- **Forgetting the duplicates in the answer.** When the problem asks for **different** results (exercise 3), skip equal values after using one.

## Exercises

### 1. A sentence that reads the same backwards (easy)

Return `true` if a sentence is a palindrome, ignoring case and everything that is not a letter or a digit. `"Was it a car or a cat I saw?"` → `true`. Use O(1) extra space.

<details>
<summary>Solution</summary>

```ts
function isPalindromeSentence(text: string): boolean {
  const isAlphanumeric = (char: string) => /[a-z0-9]/i.test(char);
  let left = 0;
  let right = text.length - 1;
  while (left < right) {
    if (!isAlphanumeric(text[left])) left++;
    else if (!isAlphanumeric(text[right])) right--;
    else if (text[left].toLowerCase() !== text[right].toLowerCase()) return false;
    else {
      left++;
      right--;
    }
  }
  return true;
}

console.log(isPalindromeSentence('Was it a car or a cat I saw?')); // true
console.log(isPalindromeSentence('Not a palindrome'));            // false
```

The simple version cleans the string first (`toLowerCase` and a filter) and compares it with its reverse: also O(n), but O(n) space.

**How to recognize it:** a symmetric property, compared from the two ends. **Complexity:** O(n) time, O(1) space.

</details>

### 2. Zeros to the end (easy)

Move all the zeros to the end of the array, in place, keeping the order of the other numbers. `[4, 0, 5, 0, 0, 7]` → `[4, 5, 7, 0, 0, 0]`.

<details>
<summary>Solution</summary>

```ts
function zerosToEnd(items: number[]): void {
  let write = 0;
  for (let read = 0; read < items.length; read++) {
    if (items[read] !== 0) {
      items[write] = items[read];
      write++;
    }
  }
  for (let i = write; i < items.length; i++) items[i] = 0; // fill the rest
}

const readings = [4, 0, 5, 0, 0, 7];
zerosToEnd(readings);
console.log(readings); // [ 4, 5, 7, 0, 0, 0 ]
```

**How to recognize it:** "in place", "keep the order", and a set of elements to keep. Read and write pointers, as in `dedupeSorted`. **Complexity:** O(n) time, O(1) space.

</details>

### 3. Three numbers that add up to zero (medium)

Return all the different triples of numbers from the array that add up to 0. Each triple in increasing order, and no triple twice. `[2, -1, 0, -1, 1, -2]` → `[[-2, 0, 2], [-1, -1, 2], [-1, 0, 1]]`.

<details>
<summary>Solution</summary>

Sort, then fix the first number and search the other two with the two pointers from the minimal example.

```ts
function triplesToZero(input: number[]): number[][] {
  const nums = [...input].sort((a, b) => a - b);
  const result: number[][] = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue; // same first number: same triples
    let left = i + 1;
    let right = nums.length - 1;
    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        result.push([nums[i], nums[left], nums[right]]);
        left++;
        while (left < right && nums[left] === nums[left - 1]) left++; // skip equal values
        right--;
      }
    }
  }
  return result;
}

console.log(JSON.stringify(triplesToZero([2, -1, 0, -1, 1, -2]))); // [[-2,0,2],[-1,-1,2],[-1,0,1]]
console.log(JSON.stringify(triplesToZero([1, 2, 3])));              // []
```

The brute force with three nested loops is O(n³). Sorting costs O(n log n), and each of the n first numbers costs an O(n) scan: O(n²) in total.

**How to recognize it:** "pairs" or "triples" with a target sum, where the original positions do not matter, so you are free to sort. **Complexity:** O(n²) time, O(n) space for the sorted copy.

</details>

## Further reading

- [Hash maps and sets](../../data-structures/hash-maps-and-sets/)
- [Linked lists](../../data-structures/linked-lists/): fast and slow pointers
