---
title: Heap
description: Code di priorità, come un heap tiene in cima l'elemento più piccolo in O(log n), e lo schema dei primi k.
sidebar:
  order: 6
---

## Cosa e perché

A volte non serve avere tutto ordinato: serve solo, più e più volte, l'elemento **più piccolo** (o il più grande, o il più urgente), mentre continuano ad arrivarne di nuovi. È una **coda di priorità**, e un **heap** è il modo abituale di costruirla.

| Operazione | Array ordinato | Heap |
|---|---|---|
| guardare l'elemento in cima | O(1) | O(1) |
| aggiungere un elemento | O(n): gli elementi si spostano per fare spazio | O(log n) |
| togliere l'elemento in cima | O(n) o O(1), dipende dall'estremità | O(log n) |

Gli heap stanno dietro agli scheduler dei compiti, al cammino minimo di Dijkstra e ai problemi da colloquio con "i k più piccoli", "i k più frequenti", "fondi k liste ordinate". JavaScript **non ha un heap integrato**, quindi in un colloquio potresti doverne scrivere uno: la classe qui sotto è di circa 40 righe.

## Come funziona

Un heap è un albero binario con una regola: **ogni genitore viene prima dei suoi figli** (in un min-heap: è minore o uguale). Quindi l'elemento in cima è sempre nella radice. Tra fratelli non c'è nessun ordine.

L'albero è salvato in un semplice array, livello per livello, senza riferimenti:

```txt
        1            index:  0  1  2  3  4
      /   \          value: [1, 2, 8, 5, 3]
     2     8
    / \              children of i:  2i + 1 and 2i + 2
   5   3             parent of i:    floor((i - 1) / 2)
```

- **push**: metti il nuovo elemento in fondo all'array, poi scambialo con il genitore finché deve venire prima di lui ("sift up").
- **pop**: prendi la radice, sposta l'ultimo elemento nella radice, poi scambialo con il figlio minore finché serve ("sift down").

Entrambe percorrono un solo cammino dell'albero, e l'albero è sempre bilanciato, quindi la sua altezza è log n: O(log n).

## Esempio minimo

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

La funzione `before` decide il tipo di heap: `a < b` dà un min-heap, `a > b` un max-heap, e con gli oggetti confronti il campo che ti interessa.

## Errori comuni

- **Riordinare dopo ogni inserimento.** `items.push(x); items.sort(...)` costa O(n log n) per inserimento. Con molti inserimenti e rimozioni, un heap è molto più veloce.
- **Pensare che l'array sia ordinato.** `[1, 2, 8, 5, 3]` è un heap valido. È garantito solo il primo elemento; per averli tutti in ordine, estraili uno alla volta.
- **Il tipo di heap sbagliato per i primi k.** Per tenere i k elementi **più grandi**, usa un **min**-heap di dimensione k: la sua cima è il più piccolo dei k, il primo da scartare quando arriva un elemento più grande (esercizio 1).
- **Scrivere un heap quando basta ordinare.** Se tutti i dati ci sono fin dall'inizio e ti servono tutti in ordine, `sort` è più semplice. Un heap conviene quando gli elementi continuano ad arrivare, o quando ti servono solo i primi k.

## Esercizi

### 1. Il k-esimo più grande (facile)

Restituisci il k-esimo numero più grande di un array. `[3, 9, 1, 7, 5]` con `k = 2` → 7. Ordinare costa O(n log n); fallo in O(n log k), che è meglio quando k è piccolo.

<details>
<summary>Soluzione</summary>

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

**Come riconoscerlo:** "i k più grandi", "i k più vicini", "i k più frequenti". Tieni un heap di dimensione k, con l'ordine **opposto** a quello che cerchi. **Complessità:** O(n log k) in tempo, O(k) in spazio.

</details>

### 2. Fondere k array ordinati (medio)

Fondi diversi array ordinati in un unico array ordinato. Con k array e n numeri in totale, fallo in O(n log k).

<details>
<summary>Soluzione</summary>

Il prossimo numero del risultato è sempre il più piccolo tra le **teste correnti** degli array. Tieni queste teste in un min-heap: una voce per array, con la posizione da cui viene.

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

**Come riconoscerlo:** diverse sorgenti ordinate, e ti serve sempre l'elemento corrente più piccolo tra tutte. **Complessità:** O(n log k) in tempo, perché l'heap non contiene mai più di k voci; O(k) in spazio oltre al risultato.

</details>

### 3. Mediana in tempo reale (medio)

I numeri arrivano uno alla volta. Dopo ognuno, restituisci la mediana di tutti i numeri visti finora (con un numero pari di elementi, la media dei due centrali). `[5, 15, 1, 3]` → `[5, 10, 5, 4]`.

<details>
<summary>Soluzione</summary>

Dividi i numeri in due metà: un **max**-heap con la metà più piccola e un **min**-heap con la metà più grande. Le loro cime sono i due numeri centrali. Dopo ogni inserimento, sposta un elemento dall'altra parte se le dimensioni differiscono di più di uno.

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

Ordinare dopo ogni numero costerebbe O(n log n) per numero. I due heap danno O(log n) per numero.

**Come riconoscerlo:** "mediana", "centrale", con dati che continuano ad arrivare. **Complessità:** O(log n) per numero, O(n) in spazio.

</details>

## Approfondimenti

- [Alberi](../trees/)
- [Visualgo: binary heap](https://visualgo.net/en/heap) (in inglese): guarda sift up e sift down passo per passo
