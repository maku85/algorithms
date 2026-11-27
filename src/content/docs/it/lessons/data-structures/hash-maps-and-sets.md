---
title: Hash map e set
description: Ricerche in O(1) con Map e Set, come funzionano dentro e gli schemi che rendono possibili.
sidebar:
  order: 2
---

## Cosa e perché

Una **hash map** conserva coppie chiave → valore e trova un valore dalla sua chiave in O(1) in media. Un **set** è la stessa idea con le sole chiavi: "l'ho già visto?". In JavaScript sono `Map` e `Set`.

Sono lo strumento più utile nei colloqui: buona parte dei problemi diventa O(n) appena ti ricordi le cose in una Map invece di cercare di nuovo in un array. Il prezzo è O(n) di memoria.

## Esempio minimo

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

`pairForBudget` con due cicli annidati sarebbe O(n²). Con la Map, per ogni prezzo chiediamo in O(1) "ho già visto il prezzo che lo completa?". È O(n).

## Come funziona dentro

```txt
key 'red'  →  hash function  →  a number, e.g. 7  →  bucket 7 of an internal array
```

Una **funzione di hash** trasforma la chiave in un numero, che dice in quale posizione (bucket) di un array interno va il valore. Leggendo la stessa chiave si ottiene lo stesso numero, quindi la ricerca va dritta alla posizione giusta: O(1).

Due chiavi possono finire nello stesso bucket (una **collisione**): il bucket allora contiene una piccola lista. Se tutto finisse in un solo bucket, una ricerca sarebbe O(n), ma le buone funzioni di hash lo rendono rarissimo. Nei colloqui si dice "O(1) in media".

## Quando due chiavi sono uguali

Numeri e stringhe si confrontano per valore. Oggetti e array si confrontano **per riferimento**: un altro array con lo stesso contenuto è una chiave diversa.

```ts
const byArray = new Set<number[]>();
byArray.add([1, 2]);
console.log(byArray.has([1, 2])); // false

const byKey = new Set<string>();
byKey.add([1, 2].join(','));
console.log(byKey.has([1, 2].join(','))); // true
```

Per usare una coppia (come una cella di una griglia) come chiave, trasformala in stringa: `` `${row},${col}` ``.

## Map o oggetto semplice?

Usa `Map` quando le chiavi vengono dai dati. Un oggetto semplice `{}` ha solo chiavi stringa ed eredita proprietà: `counts['constructor']` esiste già prima che tu lo scriva. Una `Map` ha chiavi di qualsiasi tipo, una `size`, e mantiene l'ordine di inserimento. Gli oggetti semplici vanno bene per chiavi fisse e note (`{ name, age }`).

## Errori comuni

- **Dimenticare la chiave mancante.** `counts.get(word) + 1` dà `NaN` la prima volta, perché `get` restituisce `undefined`. Scrivi `(counts.get(word) ?? 0) + 1`.
- **Array o oggetti come chiavi.** Come visto sopra, si confrontano per riferimento. Usa una chiave stringa.
- **Aspettarsi l'ordine alfabetico.** `Map` e `Set` mantengono l'ordine di inserimento, non quello ordinato. Ordina le chiavi quando ti servono ordinate.
- **Usare una Map quando bastano 26 contatori.** Con sole lettere minuscole, un array di 26 numeri è più semplice e più veloce (vedi [Array e stringhe](../arrays-and-strings/)).

## Esercizi

### 1. Il primo carattere che compare una volta (facile)

Restituisci il primo carattere di `text` che compare esattamente una volta, oppure `null` se non ce n'è nessuno. `"swiss"` → `"w"`.

<details>
<summary>Soluzione</summary>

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

Due passate: la prima conta, la seconda cerca il primo conteggio uguale a 1 **nell'ordine originale**. Funzionerebbe anche scorrere la Map, perché una Map mantiene l'ordine di inserimento.

**Come riconoscerlo:** "quante volte", "compare una volta", "duplicati". Prima conta, poi decidi. **Complessità:** O(n) in tempo, O(k) in spazio, dove k è il numero di caratteri diversi.

</details>

### 2. Raggruppare gli anagrammi (medio)

Due parole sono anagrammi se usano le stesse lettere lo stesso numero di volte. Raggruppa una lista di parole per anagramma, nell'ordine in cui ogni gruppo compare la prima volta.

<details>
<summary>Soluzione</summary>

Tutti gli anagrammi diventano la stessa stringa se ne ordini le lettere: usala come chiave.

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

**Come riconoscerlo:** "raggruppa gli elementi equivalenti". Trova una **chiave canonica** uguale per tutti gli elementi equivalenti e usala in una Map. **Complessità:** O(n · k log k) in tempo, dove k è la lunghezza di una parola (l'ordinamento di ogni parola); O(n · k) in spazio.

</details>

### 3. La sequenza più lunga di giorni consecutivi (medio)

`days` contiene i numeri dei giorni in cui un utente ha fatto l'accesso, non ordinati e magari ripetuti. Restituisci la lunghezza della sequenza più lunga di giorni consecutivi. `[10, 4, 20, 1, 3, 2, 11]` → 4 (giorni 1, 2, 3, 4). Fallo in O(n), senza ordinare.

<details>
<summary>Soluzione</summary>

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

Sembra O(n²) per via del `while` dentro il `for`, ma non lo è: il `while` parte solo dal primo giorno di una sequenza, quindi ogni giorno viene visitato da un `while` al massimo una volta. In totale, O(n).

**Come riconoscerlo:** "consecutivi" con input non ordinato e la richiesta di non ordinare. Un Set risponde a "c'è il successivo?" in O(1). Ordinare prima (O(n log n)) è una buona risposta da dire prima di questa. **Complessità:** O(n) in tempo, O(n) in spazio.

</details>

## Approfondimenti

- [Array e stringhe](../arrays-and-strings/)
- [MDN: Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) (in inglese)
- [MDN: Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set) (in inglese)
