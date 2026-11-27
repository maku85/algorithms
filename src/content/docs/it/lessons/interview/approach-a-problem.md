---
title: Come affrontare un problema
description: I passi da seguire in un colloquio tecnico, un esempio svolto, e una tabella dagli indizi di un problema allo schema che lo risolve.
sidebar:
  order: 1
---

## Cosa e perché

In un colloquio tecnico, chi ti valuta guarda **come** arrivi alla soluzione tanto quanto la soluzione stessa: se fai le domande giuste, se parti da qualcosa che funziona, se lo migliori con una ragione, se controlli il tuo codice. Chi ragiona ad alta voce e arriva a una soluzione O(n²) corretta spesso va meglio di chi scrive in silenzio una soluzione O(n) ricordata a metà e non sa spiegarla.

La buona notizia: il procedimento è sempre lo stesso, e si può allenare.

## I passi

1. **Capire e chiarire.** Ripeti il problema con parole tue. Chiedi quello che non è detto: l'input può essere vuoto? Ci sono numeri negativi, duplicati? È ordinato? Quanto può essere grande? Cosa restituisco se non c'è risposta?
2. **Esempi.** Scrivi un esempio normale e calcola la risposta a mano. Poi i casi limite: vuoto, un elemento, tutti uguali, nessuna risposta.
3. **Prima la forza bruta.** Di' la soluzione più semplice che funziona, e la sua complessità. Non devi per forza scriverla, ma dirla mostra che hai capito il problema e ti dà una soluzione di riserva.
4. **Migliorare.** Cerca cosa la forza bruta ripete più e più volte, e gli indizi nel testo (la tabella qui sotto). Di' l'idea e la sua complessità **prima** di scrivere codice, e controlla che chi ti valuta sia d'accordo.
5. **Codice.** Nomi chiari, piccole funzioni di supporto, parlando mentre scrivi. Non preoccuparti della sintassi perfetta di un metodo raro: di' cosa andresti a cercare.
6. **Test.** Esegui il tuo codice a mano sul tuo esempio, riga per riga, con i valori delle variabili. Poi sui casi limite. La maggior parte dei bug si trova qui, da te, e questo conta a tuo favore.
7. **Complessità.** Indica tempo e spazio. Di' cosa cambieresti se l'input fosse enorme, o se la memoria fosse poca.

## Un esempio svolto

> `prices[i]` è il prezzo di un'azione il giorno `i`. Compra una volta e vendi una volta, in un giorno successivo. Qual è il guadagno migliore? Se non si può guadagnare, restituisci 0.

**1. Chiarire.** Posso comprare e vendere lo stesso giorno? (Nessun guadagno comunque.) L'array può essere vuoto? (Sì: restituisci 0.) I prezzi sono interi? (Sì.)

**2. Esempi.** `[7, 3, 5, 1, 6, 4]` → compra a 1, vendi a 6: 5. `[9, 7, 4]` → i prezzi scendono soltanto: 0.

**3 e 4. Forza bruta, poi miglioramento.** Prova ogni coppia di giorni: O(n²). Cosa ripete? Per ogni giorno di vendita, guarda di nuovo tutti i giorni precedenti per trovare il più economico. Ma "il giorno più economico finora" si può **tenere** in una variabile mentre scorriamo l'array: O(n), O(1) in spazio.

```ts
// Brute force: every buy day, every later sell day. O(n²).
function bestProfitBrute(prices: number[]): number {
  let best = 0;
  for (let buy = 0; buy < prices.length; buy++) {
    for (let sell = buy + 1; sell < prices.length; sell++) {
      best = Math.max(best, prices[sell] - prices[buy]);
    }
  }
  return best;
}

// Improved: for each day, the best buy is the cheapest day before it. O(n).
function bestProfit(prices: number[]): number {
  let cheapest = Infinity;
  let best = 0;
  for (const price of prices) {
    best = Math.max(best, price - cheapest); // sell today
    cheapest = Math.min(cheapest, price);    // or remember today as a buy day
  }
  return best;
}

console.log(bestProfit([7, 3, 5, 1, 6, 4])); // 5
console.log(bestProfit([9, 7, 4]));          // 0
console.log(bestProfit([]));                 // 0
console.log(bestProfit([2, 9, 1, 3]) === bestProfitBrute([2, 9, 1, 3])); // true
```

**6. Test.** Su `[7, 3, 5, 1, 6, 4]`: cheapest vale 7, 3, 3, 1, 1, 1; best vale 0, 0, 2, 2, 5, 5. L'ordine delle due righe conta: la vendita si controlla **prima** che oggi diventi il giorno più economico, quindi non compriamo e vendiamo mai lo stesso giorno. Confrontare con la forza bruta su qualche input è un modo economico per acquistare fiducia.

**7. Complessità.** O(n) in tempo, O(1) in spazio.

## Dall'indizio allo schema

| Se il problema dice… | Pensa a |
|---|---|
| "già visto", "duplicati", "conta", "coppia con una somma" (non ordinato) | [Hash map e set](../../data-structures/hash-maps-and-sets/) |
| array ordinato, coppia o terna con un obiettivo, "sul posto" | [Two pointers](../../patterns/two-pointers/) |
| sottoarray o sottostringa contigui, "il più lungo / corto con…" | [Sliding window](../../patterns/sliding-window/) |
| molte somme su intervalli dello stesso array | somme prefisse ([Array e stringhe](../../data-structures/arrays-and-strings/)) |
| input ordinato e meglio di O(n), "il valore minimo tale che…" | [Ricerca binaria](../../patterns/binary-search/) |
| parentesi da abbinare, annulla, "il prossimo elemento più grande" | [Stack e code](../../data-structures/stacks-and-queues/) |
| "i k più grandi / piccoli / frequenti", dati che continuano ad arrivare | [Heap](../../data-structures/heaps/) |
| albero, dati annidati, una risposta costruita dai figli | [Alberi](../../data-structures/trees/), [ricorsione](../../basics/recursion/) |
| griglia, rete, dipendenze, "collegati", "meno passi" | [Grafi](../../data-structures/graphs/), [BFS e DFS](../../patterns/bfs-and-dfs/) |
| "tutte le combinazioni / sottoinsiemi / ordinamenti", n piccolo (≤ 20) | [Backtracking](../../patterns/backtracking/) |
| intervalli, calendari, "il più possibile" | ordina, poi [greedy](../../patterns/greedy/) |
| "in quanti modi", "minimo / massimo", scelte che si influenzano | [Programmazione dinamica 1D](../../patterns/dynamic-programming-1d/), [2D](../../patterns/dynamic-programming-2d/) |

Anche la dimensione dell'input è un indizio (vedi [Big-O](../../basics/big-o/)): n fino a 20 permette l'esponenziale; fino a qualche migliaio permette O(n²); 100.000 o più richiede O(n log n) o O(n).

## Errori comuni

- **Scrivere codice subito.** Cinque minuti di domande ed esempi ne risparmiano venti di riscrittura. Chi ti valuta se li aspetta.
- **Il silenzio.** Se pensi senza parlare, chi ti valuta non può aiutarti né darti merito. Di' cosa stai provando, anche quando sei bloccato.
- **Saltare la forza bruta.** "So che c'è un trucco furbo" con niente alla lavagna è peggio di un O(n²) funzionante e un piano.
- **Non testare.** Dire "credo che funzioni" invece di eseguire a mano il tuo esempio. Trova i tuoi bug prima di chi ti valuta.
- **Ignorare i suggerimenti.** Un suggerimento non è un fallimento: usarlo bene fa parte di ciò che viene valutato.
- **Memorizzare soluzioni invece di schemi.** Chi fa i colloqui cambia apposta i dettagli. Allenati a riconoscere l'indizio, poi lo schema, poi il codice.

## Esercizi

Per ogni problema, segui i passi: chiarire, esempi, forza bruta, miglioramento, codice, test, complessità. La soluzione dice quale schema usa, ma prova prima a trovarlo dagli indizi.

### 1. Stessi numeri, ordine diverso (facile)

Restituisci `true` se due array contengono gli stessi numeri lo stesso numero di volte, in qualsiasi ordine. `[3, 1, 2, 1]` e `[1, 1, 3, 2]` → `true`; `[1, 2]` e `[1, 1]` → `false`.

<details>
<summary>Soluzione</summary>

**Schema:** contare, quindi una [hash map](../../data-structures/hash-maps-and-sets/). Forza bruta: ordina entrambi e confronta, O(n log n). Con una Map: aggiungi uno per ogni numero del primo array, togli uno per il secondo; ogni conteggio deve finire a zero.

```ts
function sameNumbers(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<number, number>();
  for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1);
  for (const x of b) {
    const left = counts.get(x) ?? 0;
    if (left === 0) return false; // b has an extra x
    counts.set(x, left - 1);
  }
  return true;
}

console.log(sameNumbers([3, 1, 2, 1], [1, 1, 3, 2])); // true
console.log(sameNumbers([1, 2], [1, 1]));             // false
```

**Complessità:** O(n) in tempo, O(n) in spazio. Il controllo iniziale sulla lunghezza rende automatico "alla fine ogni conteggio è zero".

</details>

### 2. Le parole più usate (medio)

Restituisci le `k` parole più frequenti di una lista, dalla più frequente; le parole con lo stesso conteggio in ordine alfabetico. `['tea', 'code', 'tea', 'map', 'code', 'tea']` con `k = 2` → `['tea', 'code']`.

<details>
<summary>Soluzione</summary>

**Schema:** contare con una [hash map](../../data-structures/hash-maps-and-sets/), poi i primi k. Ordinare tutte le parole diverse è la cosa più semplice e va bene proporla per prima; un [heap](../../data-structures/heaps/) di dimensione k è il miglioramento quando ci sono molte parole diverse e k è piccolo.

```ts
function topWords(words: string[], k: number): string[] {
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  return [...counts.keys()]
    .sort((a, b) => counts.get(b)! - counts.get(a)! || a.localeCompare(b))
    .slice(0, k);
}

console.log(topWords(['tea', 'code', 'tea', 'map', 'code', 'tea'], 2)); // [ 'tea', 'code' ]
console.log(topWords(['b', 'a'], 2));                                   // [ 'a', 'b' ]
```

`counts.get(b)! - counts.get(a)!` vale 0 quando i conteggi sono uguali, e allora `||` passa al confronto alfabetico.

**Complessità:** O(n + u log u) in tempo, dove u è il numero di parole diverse; O(u) in spazio. Con un heap: O(n + u log k).

</details>

### 3. Quante sale (medio)

Ogni riunione è `[start, end]`, e una riunione può cominciare in una sala esattamente quando un'altra vi finisce. Qual è il numero minimo di sale che contiene tutte le riunioni? `[[9, 10], [9, 12], [11, 13], [10, 11], [12, 14]]` → 2.

<details>
<summary>Soluzione</summary>

**Schema:** intervalli, quindi prima si ordina. Ordina separatamente gli orari di inizio e quelli di fine, poi scorri gli inizi con un secondo puntatore sulle fini ([two pointers](../../patterns/two-pointers/)). Quando una riunione comincia, se la fine più vicina non ancora usata è già arrivata, quella sala è libera; altrimenti serve una sala nuova.

```ts
function roomsNeeded(meetings: [number, number][]): number {
  const starts = meetings.map((m) => m[0]).sort((a, b) => a - b);
  const ends = meetings.map((m) => m[1]).sort((a, b) => a - b);
  let rooms = 0;
  let nextEnd = 0;
  for (const start of starts) {
    if (start >= ends[nextEnd]) nextEnd++; // a meeting is over: reuse its room
    else rooms++;                         // every room is busy: open one more
  }
  return rooms;
}

console.log(roomsNeeded([[9, 10], [9, 12], [11, 13], [10, 11], [12, 14]])); // 2
console.log(roomsNeeded([[1, 5], [2, 6], [3, 7]]));                          // 3
```

Un'altra buona soluzione tiene un min-[heap](../../data-structures/heaps/) con gli orari di fine delle sale occupate. Entrambe sono O(n log n).

**Complessità:** O(n log n) in tempo per gli ordinamenti, O(n) in spazio.

</details>

## Approfondimenti

- [Notazione Big-O](../../basics/big-o/): la prima lezione, per ripassare le complessità che ti chiederanno
- [Tech Interview Handbook](https://www.techinterviewhandbook.org/coding-interview-prep/) (in inglese): una guida gratuita per prepararsi ai colloqui tecnici
