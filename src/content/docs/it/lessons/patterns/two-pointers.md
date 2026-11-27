---
title: Two pointers
description: Due indici che scorrono un array al posto di un ciclo annidato, dalle due estremità o nella stessa direzione.
sidebar:
  order: 1
---

## Cosa e perché

Molti problemi sugli array sembrano "controlla ogni coppia": due cicli annidati, O(n²). Lo schema **two pointers** (due puntatori) usa due indici che scorrono l'array, ognuno solo in avanti (o solo all'indietro), quindi insieme fanno al massimo n passi: O(n).

Ha due forme:

- **Dalle due estremità verso il centro.** Funziona quando l'array è **ordinato** (o quando il problema è simmetrico, come un palindromo).
- **Stessa direzione, velocità diverse.** Un indice legge, l'altro scrive; si usa per modificare un array sul posto. Il puntatore lento e veloce delle [liste concatenate](../../data-structures/linked-lists/) è un parente di questa forma.

## Esempio minimo

In un array ordinato, trova due numeri che sommati danno un valore obiettivo.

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

Perché si può scartare `sorted[left]` quando la somma è troppo piccola? Perché `sorted[right]` è il numero più grande ancora disponibile: se anche con lui la somma è troppo piccola, `sorted[left]` non può far parte di nessuna coppia. Ogni passo esclude un numero per sempre.

Confronta con la soluzione con la [hash map](../../data-structures/hash-maps-and-sets/): O(n) in tempo e O(n) in spazio, su qualsiasi array. Qui è O(n) in tempo e **O(1)** in spazio, ma solo perché l'array è ordinato.

## Stessa direzione: leggere e scrivere

Togli i duplicati da un array ordinato, sul posto. `read` guarda ogni elemento; `write` segna dove va il prossimo elemento da tenere.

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

`write` non supera mai `read`, quindi non sovrascriviamo mai un elemento che dobbiamo ancora leggere.

## Errori comuni

- **Usare le estremità su un array non ordinato.** Il ragionamento "troppo piccola, sposta a sinistra" funziona solo se l'array è ordinato. Se non lo è, ordinare costa O(n log n) e fa perdere le posizioni originali: una Map può essere meglio.
- **`left <= right` invece di `left < right`.** Con `<=` i due puntatori possono finire sullo stesso elemento e usarlo due volte.
- **Spostare il puntatore sbagliato.** Prima di scrivere `left++` o `right--`, di' perché quell'elemento si può scartare. Se non sai dirlo, probabilmente l'algoritmo è sbagliato.
- **Dimenticare i duplicati nella risposta.** Quando il problema chiede risultati **diversi** (esercizio 3), salta i valori uguali dopo averne usato uno.

## Esercizi

### 1. Una frase che si legge uguale al contrario (facile)

Restituisci `true` se una frase è un palindromo, ignorando maiuscole e minuscole e tutto ciò che non è una lettera o una cifra. `"Was it a car or a cat I saw?"` → `true`. Usa O(1) di spazio in più.

<details>
<summary>Soluzione</summary>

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

La versione semplice prima pulisce la stringa (`toLowerCase` e un filtro) e poi la confronta con la sua inversa: sempre O(n), ma O(n) in spazio.

**Come riconoscerlo:** una proprietà simmetrica, confrontata dalle due estremità. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 2. Gli zeri in fondo (facile)

Sposta tutti gli zeri in fondo all'array, sul posto, mantenendo l'ordine degli altri numeri. `[4, 0, 5, 0, 0, 7]` → `[4, 5, 7, 0, 0, 0]`.

<details>
<summary>Soluzione</summary>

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

**Come riconoscerlo:** "sul posto", "mantieni l'ordine", e un gruppo di elementi da tenere. Puntatori di lettura e scrittura, come in `dedupeSorted`. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 3. Tre numeri che sommati danno zero (medio)

Restituisci tutte le terne diverse di numeri dell'array che sommate danno 0. Ogni terna in ordine crescente, e nessuna terna due volte. `[2, -1, 0, -1, 1, -2]` → `[[-2, 0, 2], [-1, -1, 2], [-1, 0, 1]]`.

<details>
<summary>Soluzione</summary>

Ordina, poi fissa il primo numero e cerca gli altri due con i due puntatori dell'esempio minimo.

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

La forza bruta con tre cicli annidati è O(n³). Ordinare costa O(n log n), e ognuno degli n primi numeri costa una scansione O(n): O(n²) in totale.

**Come riconoscerlo:** "coppie" o "terne" con una somma obiettivo, dove le posizioni originali non contano, quindi sei libero di ordinare. **Complessità:** O(n²) in tempo, O(n) in spazio per la copia ordinata.

</details>

## Approfondimenti

- [Hash map e set](../../data-structures/hash-maps-and-sets/)
- [Liste concatenate](../../data-structures/linked-lists/): puntatore lento e veloce
