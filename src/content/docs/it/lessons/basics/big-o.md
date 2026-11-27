---
title: Notazione Big-O
description: Come descrivere il costo di un algoritmo quando l'input cresce, e come leggerlo dal codice.
sidebar:
  order: 1
---

## Cosa e perché

Due funzioni possono dare la stessa risposta ed essere comunque molto diverse: una finisce subito, l'altra si blocca con un input grande. La **notazione Big-O** descrive come cresce il lavoro quando cresce l'input. Ignora i dettagli (il computer, il linguaggio, le piccole costanti) e tiene solo la forma della crescita.

In un colloquio ti chiederanno sempre "qual è la complessità della tua soluzione?". È anche lo strumento per scegliere tra due soluzioni **prima** di scriverle.

## Esempio minimo

Un array contiene due volte lo stesso numero? Due soluzioni:

```ts
// Compare every pair: two nested loops over the array.
function hasDuplicateSlow(items: number[]): boolean {
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (items[i] === items[j]) return true;
    }
  }
  return false;
}

// Remember what we have seen: one loop, and a Set to look things up.
function hasDuplicateFast(items: number[]): boolean {
  const seen = new Set<number>();
  for (const item of items) {
    if (seen.has(item)) return true;
    seen.add(item);
  }
  return false;
}

console.log(hasDuplicateSlow([3, 1, 4, 1])); // true
console.log(hasDuplicateFast([3, 1, 4, 1])); // true
console.log(hasDuplicateFast([2, 7, 5]));    // false
```

Le risposte sono le stesse, il lavoro no. Contiamo i confronti che ciascuna fa nel caso peggiore (nessun duplicato, quindi controllano tutto):

```ts
function countPairComparisons(n: number): number {
  let count = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) count++;
  }
  return count;
}

for (const n of [10, 100, 1000]) {
  console.log(n, countPairComparisons(n));
}
// expected output:
// 10 45
// 100 4950
// 1000 499500
```

La versione veloce fa una ricerca per elemento: 10, 100, 1000. Con 10 volte più elementi fa 10 volte più lavoro: è **O(n)**, lineare. Quella lenta fa circa 100 volte più lavoro: è **O(n²)**, quadratica. Con un milione di elementi la differenza è di pochi millisecondi contro molti minuti.

## Le classi che incontrerai

`n` è la dimensione dell'input. Dalla più veloce alla più lenta:

| Big-O | Nome | Codice tipico | Passi con n = 1.000.000 |
|---|---|---|---|
| O(1) | costante | `map.get(key)`, `items[i]` | 1 |
| O(log n) | logaritmica | dimezzare il problema a ogni passo (ricerca binaria) | circa 20 |
| O(n) | lineare | un ciclo sull'input | 1.000.000 |
| O(n log n) | linearitmica | `items.sort()` | circa 20.000.000 |
| O(n²) | quadratica | due cicli annidati sull'input | 1.000.000.000.000 |
| O(2ⁿ) | esponenziale | provare tutti i sottoinsiemi | impossibile |

Una regola approssimativa per i colloqui: un computer fa nell'ordine di 100 milioni di passi semplici al secondo. Quindi con n = 100.000 una soluzione O(n log n) va bene e una O(n²) è troppo lenta. Usa i limiti scritti nel testo del problema come indizio della complessità che si aspettano.

## Come leggerla dal codice

- **I passi in sequenza si sommano, poi si tiene il più grande.** Un ciclo su `n` seguito da un altro ciclo su `n` è O(n + n) = O(n).
- **I cicli annidati si moltiplicano.** Un ciclo su `n` dentro un ciclo su `n` è O(n²). Un ciclo su `m` dentro un ciclo su `n` è O(n · m): non chiamarlo O(n²) se i due input sono diversi.
- **Costanti e termini minori si eliminano.** O(2n + 5) è O(n). O(n² + n) è O(n²). Big-O descrive la forma, non il conteggio esatto.
- **Dimezzare vuol dire logaritmo.** Se ogni passo scarta metà di quello che resta, i passi sono circa log₂ n.
- **Di solito si indica il caso peggiore.** `hasDuplicateFast` può fermarsi al secondo elemento, ma la sua complessità è O(n).

## Complessità in spazio

Anche la memoria conta, con la stessa notazione. `hasDuplicateSlow` usa O(1) di spazio in più (solo due contatori); `hasDuplicateFast` usa O(n) per il Set. È il compromesso più comune: **spendere memoria per risparmiare tempo**. In un colloquio dille entrambe: "O(n) in tempo, O(n) in spazio".

## Errori comuni

- **Cicli nascosti.** `items.includes(x)`, `indexOf`, `filter`, `slice` e lo spread `[...items]` scorrono tutto l'array: O(n) ciascuno. Dentro un ciclo trasformano O(n) in O(n²) senza nessun `for` annidato visibile.
- **`shift()` in un ciclo.** Togliere il primo elemento sposta tutti gli altri: O(n) per chiamata. Usa invece un indice che avanza (vedi l'esercizio 3).
- **Dimenticare l'ordinamento.** Se la tua soluzione comincia con `sort()`, è almeno O(n log n), anche se il resto è O(n).
- **Considerare `Map` e `Set` magici.** Le loro ricerche sono O(1) in media, ed è quello che si dice in un colloquio. Però costano memoria.
- **Ottimizzare troppo presto.** Con 50 elementi la soluzione O(n²) chiara va benissimo. Big-O conta quando l'input può crescere.

## Esercizi

### 1. Leggere la complessità (facile)

Qual è la complessità in tempo di ciascuna funzione? Rispondi prima di aprire la soluzione.

```ts
function sumAndMax(values: number[]): [number, number] {
  let total = 0;
  for (const v of values) total += v;
  let max = -Infinity;
  for (const v of values) max = Math.max(max, v);
  return [total, max];
}

function printGrid(rows: number, cols: number): void {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // draw cell r, c
    }
  }
}

function countHalvings(n: number): number {
  let steps = 0;
  while (n > 1) {
    n = Math.floor(n / 2);
    steps++;
  }
  return steps;
}

console.log(sumAndMax([4, 9, 2])); // [ 15, 9 ]
console.log(countHalvings(1024));  // 10
```

<details>
<summary>Soluzione</summary>

- `sumAndMax`: due cicli **uno dopo l'altro**, O(n + n) = **O(n)**.
- `printGrid`: cicli annidati su due dimensioni diverse, **O(rows · cols)**. È O(n²) solo se la griglia è quadrata.
- `countHalvings`: `n` si dimezza a ogni passo, **O(log n)**. Con 1024 si ferma dopo 10 passi, perché 2¹⁰ = 1024.

**Come riconoscerlo:** conta i cicli, guarda se sono annidati e quanto velocemente la variabile del ciclo arriva alla fine (di 1 alla volta, o dimezzando).

</details>

### 2. Elementi in comune (medio)

`commonItems(a, b)` restituisce i valori presenti in entrambi gli array. Questa versione funziona, ma è lenta con array grandi. Qual è la sua complessità? Riscrivila in O(n + m).

```ts
function commonItemsSlow(a: number[], b: number[]): number[] {
  return a.filter((x) => b.includes(x));
}

console.log(commonItemsSlow([1, 2, 3, 4], [3, 4, 5])); // [ 3, 4 ]
```

<details>
<summary>Soluzione</summary>

`filter` scorre `a` (n elementi) e, per ognuno, `includes` scorre `b` (m elementi): **O(n · m)**. La soluzione è mettere `b` in un Set una volta sola, così ogni ricerca è O(1):

```ts
function commonItems(a: number[], b: number[]): number[] {
  const inB = new Set(b);
  return a.filter((x) => inB.has(x));
}

console.log(commonItems([1, 2, 3, 4], [3, 4, 5])); // [ 3, 4 ]
console.log(commonItems([1, 2], [7, 8]));          // []
```

**Come riconoscerlo:** una ricerca (`includes`, `indexOf`, `find`) dentro un ciclo. Quasi sempre un Set o una Map eliminano il ciclo interno. **Complessità:** O(n + m) in tempo, O(m) in spazio.

</details>

### 3. Una coda che rallenta (medio)

Questa funzione elabora dei compiti in ordine, il primo arrivato è il primo servito. Con 100.000 compiti è molto più lenta del previsto. Perché? Riscrivila in modo che sia O(n).

```ts
function totalDurationSlow(durations: number[]): number {
  const queue = [...durations];
  let total = 0;
  while (queue.length > 0) {
    const next = queue.shift()!;
    total += next;
  }
  return total;
}

console.log(totalDurationSlow([5, 3, 8])); // 16
```

<details>
<summary>Soluzione</summary>

`shift()` toglie il primo elemento e sposta tutti gli altri indietro di un posto: O(n) per chiamata. Chiamato n volte, fa **O(n²)**. Invece di togliere elementi, tieni l'indice del prossimo da leggere:

```ts
function totalDuration(durations: number[]): number {
  let total = 0;
  let head = 0;
  while (head < durations.length) {
    total += durations[head];
    head++;
  }
  return total;
}

console.log(totalDuration([5, 3, 8])); // 16
```

**Come riconoscerlo:** un array usato come coda con `shift()` dentro un ciclo. Il trucco dell'indice torna nella lezione su [stack e code](../../data-structures/stacks-and-queues/) e nella BFS. **Complessità:** O(n) in tempo, O(1) di spazio in più.

</details>

## Approfondimenti

- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/) (in inglese): complessità delle strutture dati e degli algoritmi di ordinamento più comuni
- [MDN: Array.prototype.shift()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift) (in inglese)
