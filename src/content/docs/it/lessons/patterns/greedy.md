---
title: Greedy
description: Fare la scelta che sembra migliore adesso, quando basta, e come capire quando non basta.
sidebar:
  order: 6
---

## Cosa e perché

Un algoritmo **greedy** (goloso) costruisce la risposta un passo alla volta e, a ogni passo, fa la scelta che sembra migliore **adesso**, senza mai tornare indietro. Niente esplorazione di ogni opzione come nel [backtracking](../backtracking/), niente tabella di sottoproblemi come nella programmazione dinamica: una passata, spesso dopo un ordinamento. Per questo le soluzioni greedy sono brevi e veloci, di solito O(n log n).

Il problema: la scelta migliore sul momento **non sempre** fa parte della risposta migliore in assoluto. Un algoritmo greedy è corretto solo per i problemi con la struttura giusta, e in un colloquio dovresti saper dire **perché** la tua scelta è sicura.

## Esempio minimo

Hai una lista di riunioni e una sola sala. Quante riunioni possono svolgersi, al massimo, senza sovrapporsi? Ogni riunione è `[start, end]`, e una può cominciare esattamente quando finisce la precedente.

```ts
type Meeting = [number, number];

function maxMeetings(meetings: Meeting[]): number {
  const byEnd = [...meetings].sort((a, b) => a[1] - b[1]);
  let count = 0;
  let freeFrom = -Infinity; // when the room is free again
  for (const [start, end] of byEnd) {
    if (start >= freeFrom) {
      count++;
      freeFrom = end;
    }
  }
  return count;
}

console.log(maxMeetings([[9, 12], [10, 11], [11, 13], [12, 14], [13, 15]])); // 3
```

La scelta: **la riunione che finisce per prima**. Perché è sicura? Qualunque sia il calendario migliore, la sua prima riunione non finisce prima della nostra. Sostituirla con la nostra lascia il calendario valido e libera la sala almeno altrettanto presto. Quindi prendere la fine più vicina non peggiora mai le cose. Questo tipo di ragionamento ("sostituisco la scelta della risposta migliore con la mia, e niente peggiora") è il modo in cui si giustificano gli algoritmi greedy.

Altre scelte che sembrano ragionevoli sono sbagliate. L'inizio più vicino prende per prima `[9, 12]` e finisce con 2 riunioni. La più breve per prima fallisce su altri input. Prova a rompere la tua regola con esempi piccoli prima di fidarti.

## Quando il greedy sbaglia

Dare il resto con il minor numero di monete, prendendo sempre la moneta più grande che ci sta:

```ts
function greedyCoins(coins: number[], amount: number): number {
  const biggestFirst = [...coins].sort((a, b) => b - a);
  let count = 0;
  for (const coin of biggestFirst) {
    while (amount >= coin) {
      amount -= coin;
      count++;
    }
  }
  return amount === 0 ? count : -1;
}

console.log(greedyCoins([1, 2, 5, 10], 18)); // 4
console.log(greedyCoins([1, 3, 4], 6));      // 3
```

Con monete simili all'euro funziona: 10 + 5 + 2 + 1. Con monete da 1, 3 e 4 prende 4 + 1 + 1 = tre monete, ma 3 + 3 ne usa solo due. Prendere il 4 sembrava la scelta migliore ed era sbagliata, e il greedy non torna mai indietro. La soluzione corretta per qualsiasi insieme di monete è la [programmazione dinamica](../dynamic-programming-1d/).

## Errori comuni

- **Fidarsi di una regola greedy senza verificarla.** Cerca prima un piccolo controesempio. Se non lo trovi e sai spiegare l'argomento della "sostituzione", probabilmente è giusta.
- **Ordinare per la chiave sbagliata.** Per le riunioni, per orario di fine; per inizio o per durata fallisce. La chiave **è** l'algoritmo.
- **Greedy dove le scelte si influenzano.** Se prendere qualcosa adesso cambia in modo complicato quello che sarà possibile dopo (monete, uno zaino con pesi), di solito serve la programmazione dinamica.
- **Dimenticare parità e casi limite.** Orari di fine uguali, input vuoto, una riunione che comincia esattamente quando un'altra finisce: decidi cosa vuol dire `>=` o `>` per il problema.

## Esercizi

### 1. Più oggetti possibile (facile)

Con un `budget`, compra più oggetti possibile da una lista di `prices`, ogni oggetto al massimo una volta. `[20, 5, 12, 8]` con `budget = 25` → 3.

<details>
<summary>Soluzione</summary>

Prendi prima i più economici. Qualsiasi acquisto potrebbe scambiare un oggetto caro con uno più economico non preso, spendendo meno: quindi gli oggetti più economici sono sempre una scelta sicura.

```ts
function maxItems(prices: number[], budget: number): number {
  let count = 0;
  for (const price of [...prices].sort((a, b) => a - b)) {
    if (price > budget) break;
    budget -= price;
    count++;
  }
  return count;
}

console.log(maxItems([20, 5, 12, 8], 25)); // 3
console.log(maxItems([30, 40], 25));       // 0
```

**Come riconoscerlo:** "il più possibile" quando tutti gli oggetti valgono uguale. Prima il costo più basso. **Complessità:** O(n log n) in tempo per l'ordinamento, O(n) in spazio per la copia ordinata.

</details>

### 2. Pietre per attraversare (medio)

Sei sulla prima di una fila di pietre. `stones[i]` è il salto più lungo che puoi fare dalla pietra `i` (puoi anche saltare più corto). Riesci ad arrivare all'ultima pietra? `[1, 2, 0, 1, 3]` → `true`, `[2, 1, 0, 0, 1]` → `false`.

<details>
<summary>Soluzione</summary>

Scorri le pietre e tieni **la pietra più lontana raggiungibile finora**. Se arrivi a una pietra oltre quella, sei bloccato.

```ts
function canReachEnd(stones: number[]): boolean {
  let farthest = 0;
  for (let i = 0; i < stones.length; i++) {
    if (i > farthest) return false; // this stone cannot be reached
    farthest = Math.max(farthest, i + stones[i]);
  }
  return true;
}

console.log(canReachEnd([1, 2, 0, 1, 3])); // true
console.log(canReachEnd([2, 1, 0, 0, 1])); // false
```

Nella seconda fila, le pietre 0, 1 e 2 arrivano al massimo alla pietra 2, che ha 0: la pietra 3 non si raggiunge mai.

Una soluzione con il backtracking proverebbe ogni lunghezza di salto: esponenziale. Quella greedy ricorda solo la portata migliore.

**Come riconoscerlo:** "riesci ad arrivare", con un intervallo di mosse da ogni posizione. Tieni il valore migliore finora invece di provare ogni percorso. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 3. Unire i periodi sovrapposti (medio)

Ogni periodo è `[start, end]`, estremi inclusi. Unisci i periodi che si sovrappongono o si toccano, e restituisci il risultato ordinato. `[[5, 8], [1, 4], [3, 5], [10, 12], [11, 11]]` → `[[1, 8], [10, 12]]`.

<details>
<summary>Soluzione</summary>

Ordina per inizio. Poi ogni periodo o si sovrappone all'ultimo unito (estendilo) o comincia dopo (aprine uno nuovo).

```ts
function mergePeriods(periods: [number, number][]): [number, number][] {
  const byStart = [...periods].sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [start, end] of byStart) {
    const last = merged[merged.length - 1];
    if (last !== undefined && start <= last[1]) {
      last[1] = Math.max(last[1], end); // overlaps: extend
    } else {
      merged.push([start, end]);        // a gap: new period
    }
  }
  return merged;
}

console.log(JSON.stringify(mergePeriods([[5, 8], [1, 4], [3, 5], [10, 12], [11, 11]]))); // [[1,8],[10,12]]
```

`Math.max` conta: `[11, 11]` sta dentro `[10, 12]`, e senza di lui la fine si accorcerebbe a 11.

**Come riconoscerlo:** intervalli, sovrapposizioni, calendari. Ordinare per inizio (o per fine, come nell'esempio minimo) è quasi sempre il primo passo. **Complessità:** O(n log n) in tempo, O(n) in spazio.

</details>

## Approfondimenti

- [Backtracking](../backtracking/)
- [Programmazione dinamica 1D](../dynamic-programming-1d/): il problema delle monete risolto correttamente
