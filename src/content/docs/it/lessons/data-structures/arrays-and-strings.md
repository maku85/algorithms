---
title: Array e stringhe
description: Quanto costa ogni operazione sugli array, lavorare sul posto, somme prefisse e le trappole delle stringhe.
sidebar:
  order: 1
---

## Cosa e perché

La maggior parte dei problemi da colloquio comincia con un array o una stringa. Prima di scegliere un algoritmo devi sapere quanto costano le operazioni di base, perché quelle lente si nascondono dietro nomi di metodo brevi.

| Operazione | Costo | Perché |
|---|---|---|
| `items[i]`, `items.length` | O(1) | la posizione si calcola direttamente |
| `push`, `pop` | O(1) | lavorano in fondo, non si sposta niente |
| `shift`, `unshift`, `splice` in mezzo | O(n) | ogni elemento dopo la modifica si sposta |
| `includes`, `indexOf`, `find` | O(n) | guardano gli elementi uno alla volta |
| `slice`, `[...items]`, `concat` | O(k) | copiano k elementi |
| `sort` | O(n log n) | |

Le stringhe funzionano come array di caratteri in sola lettura: `text[i]` è O(1), ma ogni "modifica" crea una nuova stringa.

## Esempio minimo

Due tecniche che tornano di continuo: **lavorare sul posto** (modificare l'array senza copiarlo, quindi O(1) di spazio in più) e le **somme prefisse**.

```ts
// Reverse in place: swap the two ends and move inward.
function reverseRange(items: number[], from: number, to: number): void {
  while (from < to) {
    [items[from], items[to]] = [items[to], items[from]];
    from++;
    to--;
  }
}

const values = [1, 2, 3, 4, 5];
reverseRange(values, 0, values.length - 1);
console.log(values); // [ 5, 4, 3, 2, 1 ]

// Prefix sums: prefix[i] is the sum of the first i elements.
function buildPrefix(items: number[]): number[] {
  const prefix = [0];
  for (const item of items) prefix.push(prefix[prefix.length - 1] + item);
  return prefix;
}

const prefix = buildPrefix([3, 1, 4, 1, 5]);
console.log(prefix); // [ 0, 3, 4, 8, 9, 14 ]
// Sum of the elements from index 1 to 3 (1 + 4 + 1), in O(1):
console.log(prefix[4] - prefix[1]); // 6
```

Le somme prefisse costano O(n) una volta sola, poi rispondono a qualsiasi "somma da i a j" in O(1). Convengono quando ci sono molte domande sullo stesso array.

## I caratteri come numeri

Quando l'input contiene solo lettere minuscole, un array di 26 contatori è un'alternativa piccola e veloce a una Map:

```ts
function letterCounts(word: string): number[] {
  const counts = new Array<number>(26).fill(0);
  for (const char of word) counts[char.charCodeAt(0) - 'a'.charCodeAt(0)]++;
  return counts;
}

const counts = letterCounts('banana');
console.log(counts[0], counts[1], counts[13]); // 3 1 2
```

`charCodeAt(0) - 'a'.charCodeAt(0)` trasforma `'a'` in 0, `'b'` in 1, e così via.

## Errori comuni

- **`sort()` senza funzione di confronto.** Ordina come stringhe: `[10, 9, 1].sort()` dà `[1, 10, 9]`. Per i numeri scrivi sempre `sort((a, b) => a - b)`.
- **Errori di uno (off by one).** L'indice finale è incluso o no? `slice(1, 3)` prende gli indici 1 e 2. Decidilo una volta per funzione e scrivilo in un commento.
- **Modificare un array mentre lo scorri.** Togliere elementi dentro un `for` fa saltare il successivo. Costruisci un nuovo array, oppure scorri dalla fine.
- **Confrontare array con `===`.** Confronta i riferimenti: `[1] === [1]` è `false`. Confronta elemento per elemento, oppure confronta una chiave stringa.
- **Emoji e lettere accentate.** `'😀'.length` vale 2, perché alcuni caratteri occupano due unità di codice. `[...text]` divide per caratteri veri. I problemi da colloquio di solito dicono "solo lettere ASCII": se non lo dicono, chiedilo.

## Esercizi

### 1. Vendite tra due giorni (facile)

`sales[i]` è l'incasso del giorno `i`. Riceverai molte domande del tipo "quanto dal giorno `from` al giorno `to`, entrambi inclusi?". Scrivi `makeSalesQuery(sales)` che prepara i dati una volta sola e restituisce una funzione che risponde a ogni domanda in O(1).

<details>
<summary>Soluzione</summary>

```ts
function makeSalesQuery(sales: number[]): (from: number, to: number) => number {
  const sums = buildPrefix(sales);
  return (from, to) => sums[to + 1] - sums[from];
}

const salesBetween = makeSalesQuery([20, 0, 35, 10, 5]);
console.log(salesBetween(0, 4)); // 70
console.log(salesBetween(2, 3)); // 45
console.log(salesBetween(1, 1)); // 0
```

**Come riconoscerlo:** molte domande di somma su intervalli dello stesso array, e l'array non cambia. **Complessità:** O(n) per preparare, O(1) per domanda, O(n) in spazio.

</details>

### 2. Ruotare sul posto (medio)

Ruota un array di `k` posizioni verso destra, sul posto: `[1, 2, 3, 4, 5]` con `k = 2` diventa `[4, 5, 1, 2, 3]`. Usa O(1) di spazio in più. `k` può essere più grande della lunghezza.

<details>
<summary>Soluzione</summary>

Tre inversioni: tutto l'array, poi i primi `k` elementi, poi il resto.

```ts
function rotateRight(items: number[], k: number): void {
  const n = items.length;
  if (n === 0) return;
  k = k % n;
  reverseRange(items, 0, n - 1);  // [5, 4, 3, 2, 1]
  reverseRange(items, 0, k - 1);  // [4, 5, 3, 2, 1]
  reverseRange(items, k, n - 1);  // [4, 5, 1, 2, 3]
}

const rotated = [1, 2, 3, 4, 5];
rotateRight(rotated, 2);
console.log(rotated); // [ 4, 5, 1, 2, 3 ]

const small = [1, 2, 3];
rotateRight(small, 4);
console.log(small); // [ 3, 1, 2 ]
```

La soluzione semplice (`items.unshift(items.pop()!)` per k volte) è O(n · k), perché ogni `unshift` sposta tutto.

**Come riconoscerlo:** "sul posto", "O(1) di spazio in più" e blocchi di array da spostare. Invertire delle parti è un trucco noto: se non ti viene in mente, una copia in O(n) di spazio è una buona prima risposta. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 3. Comprimere una stringa (medio)

Sostituisci ogni sequenza dello stesso carattere con il carattere e la lunghezza della sequenza: `"aaabccdddd"` diventa `"a3b1c2d4"`. Se il risultato non è più corto dell'input, restituisci l'input.

<details>
<summary>Soluzione</summary>

```ts
function compress(text: string): string {
  const parts: string[] = [];
  let runStart = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || text[i] !== text[runStart]) {
      parts.push(text[runStart] + (i - runStart));
      runStart = i;
    }
  }
  const result = parts.join('');
  return result.length < text.length ? result : text;
}

console.log(compress('aaabccdddd')); // a3b1c2d4
console.log(compress('abc'));        // abc
console.log(JSON.stringify(compress(''))); // ""
```

Il ciclo va un passo oltre la fine (`i <= text.length`) così l'ultima sequenza si chiude con lo stesso codice delle altre.

**Come riconoscerlo:** "sequenze" di elementi uguali vicini. Tieni l'inizio della sequenza corrente e chiudila quando l'elemento cambia. **Complessità:** O(n) in tempo, O(n) in spazio per il risultato.

</details>

## Approfondimenti

- [Notazione Big-O](../../basics/big-o/)
- [MDN: Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array) (in inglese)
- [MDN: Array.prototype.sort()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) (in inglese)
