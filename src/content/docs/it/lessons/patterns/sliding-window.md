---
title: Sliding window
description: Un intervallo di un array che cresce a destra e si restringe a sinistra, per i problemi su sottoarray e sottostringhe contigui.
sidebar:
  order: 2
---

## Cosa e perché

Molti problemi chiedono qualcosa sui pezzi **contigui** di un array o di una stringa: "i 3 giorni consecutivi migliori", "la sottostringa più lunga senza ripetizioni". Controllare ogni pezzo è O(n²) o peggio. Una **sliding window** (finestra scorrevole) è un intervallo `[left, right]` che scorre l'input: `right` aggiunge un elemento da un lato, `left` ne toglie uno dall'altro, e lo stato della finestra si **aggiorna** invece di ricalcolarlo.

Ogni indice si muove solo in avanti, quindi tutta la scansione è O(n). È un caso particolare dei [two pointers](../two-pointers/), in cui conta tutto quello che sta tra i due puntatori.

Ce ne sono di due tipi:

- **Dimensione fissa**: la finestra ha sempre k elementi. Ne aggiungi uno a destra, ne togli uno a sinistra.
- **Dimensione variabile**: cresci a destra; quando la finestra viola la regola, restringila da sinistra finché torna valida.

## Esempio minimo

Dimensione fissa: il totale migliore su 3 giorni consecutivi.

```ts
function bestWindowSum(values: number[], k: number): number {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += values[i]; // the first window
  let best = sum;
  for (let right = k; right < values.length; right++) {
    sum += values[right] - values[right - k]; // one in, one out
    best = Math.max(best, sum);
  }
  return best;
}

console.log(bestWindowSum([4, 2, 12, 3, 8, 1], 3)); // 23
```

Le finestre sono 4+2+12 = 18, 2+12+3 = 17, 12+3+8 = 23 e 3+8+1 = 12. Ognuna si calcola dalla precedente in O(1), invece di sommare di nuovo k numeri.

## Dimensione variabile

La sottostringa più lunga senza caratteri ripetuti. La finestra cresce a destra; quando il nuovo carattere è già dentro, si restringe a sinistra finché la ripetizione sparisce.

```ts
function longestWithoutRepeats(text: string): number {
  const inWindow = new Set<string>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    while (inWindow.has(text[right])) {
      inWindow.delete(text[left]); // shrink until text[right] can enter
      left++;
    }
    inWindow.add(text[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(longestWithoutRepeats('abacdcb')); // 4
console.log(longestWithoutRepeats('aaaa'));    // 1
```

In `'abacdcb'` la finestra migliore è `'bacd'`. Il `while` dentro il `for` non la rende O(n²): in totale `left` avanza al massimo n volte.

Lo schema, per ogni finestra variabile:

```ts nocheck
for (let right = 0; right < n; right++) {
  // 1. add input[right] to the window state
  // 2. while the window breaks the rule: remove input[left] from the state, left++
  // 3. the window [left, right] is valid: update the answer
}
```

## Errori comuni

- **Ricalcolare ogni finestra da zero.** Sommare k numeri per ogni posizione è O(n · k). Tieni lo stato e aggiornalo.
- **La dimensione della finestra.** Da `left` a `right` inclusi ci sono `right - left + 1` elementi, non `right - left`.
- **Numeri negativi con le somme.** "Restringi finché la somma è troppo grande" funziona solo se tutti i numeri sono positivi: con i negativi, togliere un elemento può far crescere la somma. Allora servono altri strumenti (somme prefisse con una Map).
- **Non contiguo.** Una sliding window è per pezzi **contigui**. Se il problema permette di saltare elementi ("sottosequenza"), di solito è [programmazione dinamica](../dynamic-programming-1d/).

## Esercizi

### 1. Media mobile (facile)

Restituisci la media di ogni finestra di `k` valori consecutivi. `[10, 20, 30, 40]` con `k = 2` → `[15, 25, 35]`.

<details>
<summary>Soluzione</summary>

```ts
function movingAverages(values: number[], k: number): number[] {
  const result: number[] = [];
  let sum = 0;
  for (let right = 0; right < values.length; right++) {
    sum += values[right];
    if (right >= k) sum -= values[right - k]; // the element that left the window
    if (right >= k - 1) result.push(sum / k);
  }
  return result;
}

console.log(movingAverages([10, 20, 30, 40], 2)); // [ 15, 25, 35 ]
```

**Come riconoscerlo:** "ogni k consecutivi", una finestra di dimensione fissa. **Complessità:** O(n) in tempo, O(1) in spazio oltre al risultato.

</details>

### 2. Il tratto più corto che raggiunge un obiettivo (medio)

`values` contiene numeri positivi. Restituisci la lunghezza del tratto contiguo più corto la cui somma è almeno `target`, oppure 0 se non esiste. `[2, 1, 5, 2, 3, 2]` con `target = 7` → 2 (il tratto `5, 2`).

<details>
<summary>Soluzione</summary>

Cresci a destra; finché la somma raggiunge l'obiettivo, registra la lunghezza e restringi a sinistra per cercarne una più corta.

```ts
function shortestReaching(values: number[], target: number): number {
  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < values.length; right++) {
    sum += values[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= values[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}

console.log(shortestReaching([2, 1, 5, 2, 3, 2], 7)); // 2
console.log(shortestReaching([1, 1, 1], 10));         // 0
```

Questa volta la risposta si aggiorna **dentro** il `while`, perché qui le finestre valide sono quelle che raggiungono l'obiettivo.

**Come riconoscerlo:** il tratto contiguo "più corto" o "più lungo" con una condizione sulla somma, e solo numeri positivi. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 3. Al massimo k caratteri diversi (medio)

Restituisci la lunghezza della sottostringa più lunga con al massimo `k` caratteri diversi. `"aabcbbd"` con `k = 2` → 4 (`"bcbb"`).

<details>
<summary>Soluzione</summary>

Lo stato è quante volte compare ogni carattere nella finestra. La regola è violata quando la Map ha più di `k` chiavi.

```ts
function longestWithKDistinct(text: string, k: number): number {
  const counts = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    counts.set(text[right], (counts.get(text[right]) ?? 0) + 1);
    while (counts.size > k) {
      const char = text[left];
      const remaining = counts.get(char)! - 1;
      if (remaining === 0) counts.delete(char); // gone from the window
      else counts.set(char, remaining);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(longestWithKDistinct('aabcbbd', 2)); // 4
console.log(longestWithKDistinct('aaa', 1));     // 3
```

**Come riconoscerlo:** "sottostringa più lunga" con un limite su cosa contiene. Lo stato della finestra è una Map di conteggi. **Complessità:** O(n) in tempo, O(k) in spazio.

</details>

## Approfondimenti

- [Two pointers](../two-pointers/)
- [Array e stringhe](../../data-structures/arrays-and-strings/): somme prefisse
