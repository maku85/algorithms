---
title: Programmazione dinamica 1D
description: Risolvere ogni sottoproblema una volta sola e ricordare la risposta, dalla memoization a una tabella, con un indice.
sidebar:
  order: 7
---

## Cosa e perché

Nella lezione sulla [ricorsione](../../basics/recursion/), `fib(20)` faceva 21.891 chiamate, perché calcolava gli stessi valori più e più volte. La **programmazione dinamica** (DP, dynamic programming) risolve il problema con un'idea sola: **risolvi ogni sottoproblema una volta, ricorda la risposta, riusala**. L'esponenziale diventa lineare.

Si applica quando valgono due cose:

- il problema si può dividere in **versioni più piccole di se stesso** (come nella ricorsione);
- le stesse versioni più piccole **tornano** molte volte (sottoproblemi sovrapposti).

Le domande tipiche: "in quanti modi…", "il minimo / il massimo…", "è possibile…". In questa lezione i sottoproblemi dipendono da un solo numero (una posizione, un importo): una tabella a una dimensione. La [prossima lezione](../dynamic-programming-2d/) ne usa due.

## Esempio minimo

Due modi di ricordare. **Memoization** (dall'alto verso il basso): tieni la funzione ricorsiva, e salva ogni risultato in una Map prima di restituirlo. **Tabulazione** (dal basso verso l'alto): riempi una tabella dai casi più piccoli in su, con un ciclo.

```ts
function fibMemo(n: number, memo = new Map<number, number>()): number {
  if (n < 2) return n;
  const known = memo.get(n);
  if (known !== undefined) return known; // already solved: reuse it
  const value = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
  memo.set(n, value);
  return value;
}

function fibTable(n: number): number {
  const table = [0, 1];
  for (let i = 2; i <= n; i++) table[i] = table[i - 1] + table[i - 2];
  return table[n];
}

console.log(fibMemo(50));  // 12586269025
console.log(fibTable(50)); // 12586269025
```

Entrambe sono O(n). La versione ingenua avrebbe bisogno di miliardi di chiamate per `fib(50)`.

La memoization spesso è più facile da scrivere: parti dalla soluzione ricorsiva e aggiungi la Map. La tabulazione non usa la ricorsione (nessun limite dello stack) e rende più facile risparmiare memoria: `fibTable` legge sempre e solo gli ultimi due valori, quindi basterebbero due variabili, O(1) in spazio.

## La ricetta

1. **Lo stato.** Scrivi in una frase cosa vuol dire `dp[i]`: "il minor numero di monete che fanno l'importo i". Se non sai dirlo, non sei pronto a scrivere codice.
2. **La ricorrenza.** Come si costruisce `dp[i]` dagli stati più piccoli: "l'ultima moneta è una certa moneta c, quindi dp[i] = dp[i − c] + 1, scegliendo la c migliore".
3. **I casi base.** Gli stati più piccoli, noti senza calcoli: "dp[0] = 0, zero monete per zero".
4. **L'ordine.** Riempi la tabella in modo che ogni stato sia pronto prima che serva: qui, da 0 in su.
5. **La risposta.** Dove si trova: `dp[amount]`.

Il problema delle monete che il [greedy](../greedy/) sbagliava, risolto con la ricetta:

```ts
function fewestCoins(coins: number[], amount: number): number {
  // best[a] = the fewest coins that make the amount a (Infinity if impossible)
  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) best[a] = Math.min(best[a], best[a - coin] + 1);
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}

console.log(fewestCoins([1, 3, 4], 6)); // 2
console.log(fewestCoins([5, 10], 3));   // -1
```

Il greedy si era impegnato con la moneta da 4. La DP prova ogni ultima moneta per ogni importo e tiene la migliore, quindi trova 3 + 3. Costo: O(importo · monete).

## Errori comuni

- **Scrivere codice prima di definire lo stato.** La maggior parte delle soluzioni DP sbagliate nasce da un `dp[i]` vago. Scrivi prima la frase in un commento.
- **Casi base sbagliati.** `best[0] = 0` e gli altri `Infinity`: se li fai partire da 0, ogni importo sembra gratis.
- **Riempire nell'ordine sbagliato.** Se `dp[i]` legge `dp[i + 1]`, un ciclo da 0 in su legge valori non ancora calcolati.
- **Una chiave di memo a cui manca una parte dello stato.** Se la funzione ha due parametri che cambiano, la chiave deve contenerli entrambi.
- **Sottosequenza o sottoarray?** Un sottoarray è contiguo ([sliding window](../sliding-window/)); una sottosequenza può saltare elementi, ed è lì che di solito entra la DP (esercizio 3).

## Esercizi

### 1. Salire le scale (facile)

Sali una scala di `n` gradini, 1 o 2 gradini alla volta. In quanti modi diversi puoi arrivare in cima? `n = 5` → 8. Usa O(1) in spazio.

<details>
<summary>Soluzione</summary>

Per arrivare al gradino i, l'ultima mossa veniva dal gradino i − 1 o dal gradino i − 2: `ways[i] = ways[i - 1] + ways[i - 2]`, con `ways[0] = ways[1] = 1`. È di nuovo Fibonacci. Servono solo gli ultimi due valori:

```ts
function waysToClimb(n: number): number {
  let twoBelow = 1; // ways[0]
  let oneBelow = 1; // ways[1]
  for (let i = 2; i <= n; i++) {
    const current = oneBelow + twoBelow;
    twoBelow = oneBelow;
    oneBelow = current;
  }
  return oneBelow;
}

console.log(waysToClimb(5)); // 8
console.log(waysToClimb(1)); // 1
```

**Come riconoscerlo:** "in quanti modi" arrivare in un punto, con poche ultime mosse possibili. Il conteggio di un punto è la somma dei conteggi dei punti da cui puoi arrivare. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 2. Turni con un giorno di riposo (medio)

`pay[i]` è quanto guadagni se lavori il giorno `i`. Non puoi lavorare due giorni di fila. Qual è il massimo che puoi guadagnare? `[3, 10, 4, 2, 8]` → 18 (giorni 1 e 4).

<details>
<summary>Soluzione</summary>

Stato: `best[i]` = il massimo che puoi guadagnare con i giorni da 0 a i. Il giorno i o riposi (`best[i - 1]`) o lavori, e allora il giorno prima era di riposo (`best[i - 2] + pay[i]`).

```ts
function bestPay(pay: number[]): number {
  let twoBefore = 0; // best up to day i - 2
  let oneBefore = 0; // best up to day i - 1
  for (const amount of pay) {
    const current = Math.max(oneBefore, twoBefore + amount);
    twoBefore = oneBefore;
    oneBefore = current;
  }
  return oneBefore;
}

console.log(bestPay([3, 10, 4, 2, 8])); // 18
console.log(bestPay([]));               // 0
```

Anche qui il greedy sbaglia: prendere prima il giorno migliore (10) e poi il migliore ancora permesso funziona su questo input, ma su `[5, 6, 5]` dà 6 invece di 10.

**Come riconoscerlo:** una scelta per ogni elemento ("lo prendo o no"), con una regola che lega i vicini, e un massimo da trovare. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 3. La sottosequenza crescente più lunga (medio)

Restituisci la lunghezza della sottosequenza più lunga (non per forza contigua) i cui valori crescono strettamente. `[3, 1, 4, 1, 5, 9, 2, 6]` → 4 (per esempio 1, 4, 5, 9).

<details>
<summary>Soluzione</summary>

Stato: `longest[i]` = la lunghezza della sottosequenza crescente più lunga che **finisce in** posizione i. Estende la migliore che finisce in una posizione precedente con un valore più piccolo.

```ts
function longestRising(values: number[]): number {
  const longest = new Array<number>(values.length).fill(1); // each value alone
  for (let i = 1; i < values.length; i++) {
    for (let j = 0; j < i; j++) {
      if (values[j] < values[i]) longest[i] = Math.max(longest[i], longest[j] + 1);
    }
  }
  return Math.max(0, ...longest);
}

console.log(longestRising([3, 1, 4, 1, 5, 9, 2, 6])); // 4
console.log(longestRising([5, 4, 3]));                // 1
```

La risposta non è `longest[n - 1]`, ma il massimo su tutte le posizioni: la sottosequenza migliore può finire ovunque. "Finisce in i" è un trucco comune per rendere lo stato facile da estendere. (Esiste una soluzione O(n log n), con la ricerca binaria; viene chiesta di rado.)

**Come riconoscerlo:** "sottosequenza", "saltare elementi", e una lunghezza o una somma migliore. **Complessità:** O(n²) in tempo, O(n) in spazio.

</details>

## Approfondimenti

- [Ricorsione e divide et impera](../../basics/recursion/): dove `fib` diventava esponenziale
- [Greedy](../greedy/): quando la scelta semplice basta
- [Programmazione dinamica 2D](../dynamic-programming-2d/)
