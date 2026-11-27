---
title: Ricorsione e divide et impera
description: Funzioni che chiamano se stesse, lo stack delle chiamate, e come dividere un problema a metà porta al merge sort.
sidebar:
  order: 2
---

## Cosa e perché

Una funzione **ricorsiva** risolve un problema chiamando se stessa su una versione più piccola dello stesso problema. Le servono due parti:

- un **caso base**: un input così piccolo che la risposta è ovvia, senza altre chiamate;
- un **caso ricorsivo**: riduci l'input, chiama la funzione, usa il risultato.

La ricorsione è lo strumento naturale per i dati a forma di albero (cartelle, commenti annidati, JSON) e per il **divide et impera**: dividi il problema, risolvi le parti, combina. Alberi, DFS e backtracking, più avanti in queste lezioni, si basano tutti su di lei.

## Esempio minimo

```ts
// Sum of the numbers from 1 to n.
function sumTo(n: number): number {
  if (n === 0) return 0;     // base case
  return n + sumTo(n - 1);   // recursive case: a smaller problem
}

console.log(sumTo(4)); // 10

// Sum of a list that can contain other lists, at any depth.
type Nested = number | Nested[];

function deepSum(value: Nested): number {
  if (typeof value === 'number') return value; // base case
  let total = 0;
  for (const item of value) total += deepSum(item);
  return total;
}

console.log(deepSum([1, [2, 3], [[4], 5]])); // 15
```

`sumTo` potrebbe essere un semplice ciclo, e nel codice vero dovrebbe esserlo. `deepSum` è dove la ricorsione dà il meglio: con un ciclo non sapresti di quanti livelli scendere.

## Lo stack delle chiamate

Ogni chiamata aspetta quella che ha avviato. Il runtime tiene le chiamate in attesa sullo **stack delle chiamate** (call stack):

```txt
sumTo(3)                waits for sumTo(2)
  sumTo(2)              waits for sumTo(1)
    sumTo(1)            waits for sumTo(0)
      sumTo(0) = 0      base case: the stack starts to unwind
    sumTo(1) = 1 + 0 = 1
  sumTo(2) = 2 + 1 = 3
sumTo(3) = 3 + 3 = 6
```

Due conseguenze:

- **Lo stack costa memoria.** Una ricorsione che scende di `d` livelli usa O(d) di spazio, anche se non crea nessun array. In un colloquio, contalo.
- **Lo stack ha un limite.** In Node è intorno ai diecimila livelli per una funzione semplice. Oltre, il programma si interrompe:

```ts
try {
  sumTo(1_000_000);
} catch (error) {
  console.log((error as Error).name); // RangeError
}
```

Quindi una ricorsione che scende di un livello **per ogni elemento** di un input grande è una cattiva idea: usa un ciclo. Una ricorsione che scende **dimezzando**, come quella qui sotto, non si avvicina mai al limite.

## Divide et impera: merge sort

Per ordinare un array: dividilo in due metà, ordina ciascuna metà (ricorsivamente), poi **fondi** (merge) le due metà ordinate.

```ts
function mergeSort(items: number[]): number[] {
  if (items.length <= 1) return items; // already sorted
  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle));
  const right = mergeSort(items.slice(middle));
  return merge(left, right);
}

// Two sorted arrays → one sorted array, always taking the smaller head.
function merge(left: number[], right: number[]): number[] {
  const result: number[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return result.concat(left.slice(i), right.slice(j));
}

console.log(mergeSort([5, 2, 9, 1, 5, 6])); // [ 1, 2, 5, 5, 6, 9 ]
```

Perché O(n log n)? Dimezzando si ottengono circa log₂ n livelli di chiamate. A ogni livello, le fusioni insieme toccano tutti gli n elementi una volta. Quindi: n di lavoro per livello × log n livelli. Usa anche O(n) di spazio in più per i nuovi array.

Nel codice vero usa `items.sort((a, b) => a - b)`. Il merge sort è qui perché l'idea (dividi, risolvi, combina) torna nella ricerca binaria, negli alberi e in molti problemi da colloquio.

## Il costo di una ricorsione

Complessità = **numero di chiamate × lavoro per chiamata**. Di solito è facile, ma attenzione alle funzioni che chiamano se stesse **due volte**:

```ts
let fibCalls = 0;

function fib(n: number): number {
  fibCalls++;
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}

console.log(fib(20), fibCalls); // 6765 21891
```

Per calcolare il 20° numero di Fibonacci fa 21.891 chiamate, perché calcola gli stessi valori più e più volte. Le chiamate circa raddoppiano a ogni passo di `n`: O(2ⁿ). Ricordare i risultati già calcolati la porta a O(n): è la [programmazione dinamica](../../patterns/dynamic-programming-1d/).

## Errori comuni

- **Nessun caso base, o uno mai raggiunto.** `sumTo(-1)` qui sopra non arriva mai a `n === 0` e riempie lo stack. Assicurati che ogni chiamata si avvicini al caso base.
- **Ricalcolare lo stesso sottoproblema.** Due chiamate ricorsive con input che si sovrappongono, come `fib`, sono un campanello d'allarme per O(2ⁿ).
- **Fare slice a ogni passo quando non serve.** `isPalindrome(s.slice(1, -1))` copia la stringa a ogni chiamata: O(n) per chiamata, O(n²) in totale. Passa invece degli indici (esercizio 1). Nel merge sort gli slice vanno bene, perché ogni livello fa già O(n) di lavoro.
- **Ricorsione dove un ciclo è più chiaro.** Scorrere una lista piatta o contare fino a n: usa un ciclo. La ricorsione serve per alberi, annidamenti e divisioni a metà.

## Esercizi

### 1. Palindromo con gli indici (facile)

Scrivi `isPalindrome(text)` con una funzione ricorsiva di supporto che riceve la stringa e due indici, `left` e `right`, senza creare nuove stringhe. `"level"` è un palindromo, `"levels"` no.

<details>
<summary>Soluzione</summary>

```ts
function isPalindrome(text: string): boolean {
  return checkRange(text, 0, text.length - 1);
}

function checkRange(text: string, left: number, right: number): boolean {
  if (left >= right) return true;                 // 0 or 1 characters left
  if (text[left] !== text[right]) return false;
  return checkRange(text, left + 1, right - 1);
}

console.log(isPalindrome('level'));  // true
console.log(isPalindrome('levels')); // false
console.log(isPalindrome(''));       // true
```

**Come riconoscerlo:** un problema su un intervallo che si restringe dai due lati. Spostare gli indici invece di fare slice mantiene ogni passo O(1). **Complessità:** O(n) in tempo, O(n) in spazio per lo stack (un ciclo con due indici userebbe O(1): nel codice vero, preferiscilo).

</details>

### 2. Potenza veloce (medio)

`power(base, exp)` con un ciclo fa `exp` moltiplicazioni: O(exp). Scrivi una versione ricorsiva in O(log exp), sfruttando il fatto che `base¹⁰ = (base⁵)²`. `exp` è un intero ≥ 0.

<details>
<summary>Soluzione</summary>

```ts
function power(base: number, exp: number): number {
  if (exp === 0) return 1;
  const half = power(base, Math.floor(exp / 2)); // computed once, used twice
  return exp % 2 === 0 ? half * half : half * half * base;
}

console.log(power(2, 10)); // 1024
console.log(power(3, 5));  // 243
console.log(power(7, 0));  // 1
```

Il trucco è calcolare `half` **una volta sola**. Scrivere `power(base, exp / 2) * power(base, exp / 2)` fa due chiamate per livello e riporta tutto a O(exp).

**Come riconoscerlo:** il problema di dimensione n si costruisce dalla risposta per dimensione n/2. Dimezzare → O(log n). **Complessità:** O(log exp) in tempo, O(log exp) di spazio per lo stack.

</details>

### 3. Quanto è profondo l'albero (medio)

Una cartella contiene altre cartelle. Scrivi `maxDepth(folder)`: una cartella senza figli ha profondità 1.

```ts
type Folder = { name: string; children: Folder[] };

const home: Folder = {
  name: 'home',
  children: [
    { name: 'docs', children: [{ name: '2025', children: [] }] },
    { name: 'photos', children: [] },
  ],
};
```

<details>
<summary>Soluzione</summary>

```ts
function maxDepth(folder: Folder): number {
  let deepestChild = 0;
  for (const child of folder.children) {
    deepestChild = Math.max(deepestChild, maxDepth(child));
  }
  return 1 + deepestChild;
}

console.log(maxDepth(home));                             // 3
console.log(maxDepth({ name: 'empty', children: [] })); // 1
```

Il caso base è nascosto nel ciclo: senza figli, il ciclo non fa niente e la funzione restituisce 1.

**Come riconoscerlo:** dati a forma di albero, e una risposta per un nodo che si costruisce dalle risposte dei suoi figli. È la forma della maggior parte dei problemi sugli alberi. **Complessità:** O(n) in tempo, dove n è il numero di cartelle; O(h) di spazio per lo stack, dove h è la profondità.

</details>

## Approfondimenti

- [Notazione Big-O](../big-o/)
- [MDN: Recursion](https://developer.mozilla.org/en-US/docs/Glossary/Recursion) (in inglese)
- [Visualgo: sorting](https://visualgo.net/en/sorting) (in inglese): guarda il merge sort passo per passo
