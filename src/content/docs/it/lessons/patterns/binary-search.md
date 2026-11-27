---
title: Ricerca binaria
description: Dimezzare lo spazio di ricerca a ogni passo, un solo schema per trovare un confine, e la ricerca binaria sulla risposta.
sidebar:
  order: 3
---

## Cosa e perché

Per trovare una parola in un dizionario di carta non leggi tutte le pagine: lo apri a metà, guardi se la parola viene prima o dopo, e scarti metà. La **ricerca binaria** fa lo stesso su un array ordinato. Ogni passo dimezza quello che resta, quindi un milione di elementi richiede circa 20 passi: O(log n) invece dell'O(n) di `indexOf`.

L'idea è più ampia di "trova un valore in un array". Funziona ogni volta che c'è un **confine**: un punto prima del quale una condizione è falsa e dopo il quale è vera. Trovare quel confine è il vero schema.

## Esempio minimo

```ts
function binarySearch(sorted: number[], target: number): number {
  let low = 0;
  let high = sorted.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) low = mid + 1; // target is in the right half
    else high = mid - 1;                     // target is in the left half
  }
  return -1;
}

const primes = [2, 3, 5, 7, 11, 13, 17];
console.log(binarySearch(primes, 11)); // 4
console.log(binarySearch(primes, 4));  // -1
```

## Un solo schema: trovare il confine

Molte domande non sono "c'è?" ma "dove comincia qualcosa?": il primo valore ≥ x, la prima versione difettosa, la velocità più bassa che basta. Hanno tutte la stessa forma: una condizione che è **falsa, falsa, …, falsa, vera, vera, …, vera**. Cerchiamo il primo `vera`.

```ts
// First index whose value is >= target, or sorted.length if there is none.
function lowerBound(sorted: number[], target: number): number {
  let low = 0;
  let high = sorted.length; // the answer may be "after the end"
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] >= target) high = mid; // mid may be the answer: keep it
    else low = mid + 1;                    // mid is too small: throw it away
  }
  return low; // low === high: the boundary
}

console.log(lowerBound([1, 3, 3, 3, 8], 3)); // 1
console.log(lowerBound([1, 3, 3, 3, 8], 4)); // 4
console.log(lowerBound([1, 3, 3, 3, 8], 9)); // 5
```

Per usarlo su un problema nuovo, cambia solo la condizione. Due regole lo mantengono corretto:

- `high = mid` quando la condizione è vera (mid potrebbe essere il primo vero), `low = mid + 1` quando è falsa.
- `mid` arrotondato **per difetto**, così `low` avanza sempre e il ciclo finisce sempre.

## Ricerca binaria sulla risposta

Il confine non deve per forza stare in un array. Qui cerchiamo un **numero**: il più grande intero il cui quadrato è al massimo n. La condizione "x · x > n" è falsa per x piccoli e vera per x grandi, quindi cerchiamo il primo x in cui è vera, poi torniamo indietro di uno.

```ts
function intSqrt(n: number): number {
  let low = 0;
  let high = n + 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (mid * mid > n) high = mid;
    else low = mid + 1;
  }
  return low - 1;
}

console.log(intSqrt(30)); // 5
console.log(intSqrt(36)); // 6
```

È il trucco dietro a molti problemi di "velocità minima", "capacità minima", "distanza massima": se riesci a controllare in fretta una risposta candidata, e il controllo passa da falso a vero una volta sola, la ricerca binaria trova la migliore (esercizio 3).

## Errori comuni

- **Un array non ordinato.** La ricerca binaria su dati non ordinati restituisce risposte sbagliate senza nessun errore. Ordinare prima costa O(n log n): conviene solo se cerchi molte volte.
- **Un ciclo che non finisce mai.** Con `low = mid` e `mid` arrotondato per difetto, quando `high = low + 1` non si muove niente. Segui lo schema: `low = mid + 1`, `high = mid`.
- **`high = length - 1` quando la risposta può essere "nessuno".** Se la risposta può stare dopo l'ultimo elemento, parti con `high = length`.
- **Una condizione non monotona.** Se la condizione va falsa, vera, falsa, non c'è un unico confine e la ricerca binaria ne trova uno a caso.

## Esercizi

### 1. Quante volte (facile)

Conta quante volte `target` compare in un array ordinato, in O(log n). `[1, 3, 3, 3, 8]` e 3 → 3.

<details>
<summary>Soluzione</summary>

I valori uguali formano un blocco: comincia al primo valore ≥ target e finisce subito prima del primo valore ≥ target + 1.

```ts
function countSorted(sorted: number[], target: number): number {
  return lowerBound(sorted, target + 1) - lowerBound(sorted, target);
}

console.log(countSorted([1, 3, 3, 3, 8], 3)); // 3
console.log(countSorted([1, 3, 3, 3, 8], 4)); // 0
```

Funziona con i numeri interi. Per valori qualsiasi, scrivi una seconda ricerca con la condizione `sorted[mid] > target`.

**Come riconoscerlo:** un array ordinato e una domanda su **dove** comincia o finisce un blocco di valori. **Complessità:** O(log n) in tempo, O(1) in spazio.

</details>

### 2. Il più piccolo in un array ruotato (medio)

Un array ordinato di numeri diversi è stato ruotato: `[2, 5, 9, 15, 18]` è diventato `[15, 18, 2, 5, 9]`. Trova il numero più piccolo in O(log n).

<details>
<summary>Soluzione</summary>

Confronta con l'ultimo elemento: i numeri dal più piccolo fino alla fine sono ≤ dell'ultimo, quelli prima sono più grandi. È un confine: falso, falso, vero, vero, vero.

```ts
function rotatedMin(nums: number[]): number {
  const last = nums[nums.length - 1];
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] <= last) high = mid;
    else low = mid + 1;
  }
  return nums[low];
}

console.log(rotatedMin([15, 18, 2, 5, 9])); // 2
console.log(rotatedMin([1, 2, 3]));         // 1
```

**Come riconoscerlo:** l'array è "quasi ordinato", e il problema chiede meglio di O(n). Cerca una condizione che lo divida in due parti. **Complessità:** O(log n) in tempo, O(1) in spazio.

</details>

### 3. La stampante più lenta che basta (medio)

Ci sono dei documenti con `pages[i]` pagine e `hours` ore per stamparli tutti. Una stampante con velocità `s` pagine all'ora lavora su un documento alla volta, e un documento di `p` pagine richiede `Math.ceil(p / s)` ore (non può cominciare il successivo nella stessa ora). Qual è la velocità intera più bassa che finisce in tempo? `pages = [12, 7, 30, 18]`, `hours = 6` → 15.

<details>
<summary>Soluzione</summary>

Controllare una velocità è facile: somma le ore. E se una velocità basta, basta anche ogni velocità più alta: falso, …, falso, vero, …, vero. La risposta sta tra 1 e il documento più lungo (a quella velocità ogni documento richiede un'ora).

```ts
function slowestEnough(pages: number[], hours: number): number {
  const finishes = (speed: number) =>
    pages.reduce((total, p) => total + Math.ceil(p / speed), 0) <= hours;
  let low = 1;
  let high = Math.max(...pages);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (finishes(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}

console.log(slowestEnough([12, 7, 30, 18], 6)); // 15
console.log(slowestEnough([12, 7, 30, 18], 4)); // 30
```

**Come riconoscerlo:** "il valore minimo (o massimo) tale che…", con un controllo facile su un candidato e monotono. **Complessità:** O(n log m) in tempo, dove m è il documento più lungo: log m candidati, ognuno controllato in O(n). O(1) in spazio.

</details>

## Approfondimenti

- [Notazione Big-O](../../basics/big-o/): perché dimezzare dà O(log n)
- [Alberi](../../data-structures/trees/): un albero binario di ricerca è la ricerca binaria trasformata in struttura
