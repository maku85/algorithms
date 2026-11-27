---
title: Backtracking
description: Costruire ogni soluzione una scelta alla volta, annullare la scelta per provare la successiva, e tagliare i rami che non possono funzionare.
sidebar:
  order: 5
---

## Cosa e perché

Alcuni problemi chiedono **tutte** le possibilità: tutti i sottoinsiemi, tutti gli ordinamenti, tutti i modi di raggiungere una somma, una disposizione che rispetti certe regole. Non ci sono scorciatoie: bisogna provarle. Il **backtracking** le prova in modo ordinato: fai una scelta, prosegui con il resto, poi **annulla** la scelta e prova la successiva.

È una [DFS](../bfs-and-dfs/) su un albero che non viene mai costruito: l'albero delle scelte. Ogni livello è una decisione, ogni percorso dalla radice a una foglia è una soluzione candidata.

Il backtracking è esponenziale, O(2ⁿ) o O(n!). Va bene quando l'input è piccolo: se un problema dice n ≤ 15 o n ≤ 20, spesso è un indizio che si aspettano proprio questo.

## Esempio minimo

Tutti i sottoinsiemi di `[1, 2, 3]`. Per ogni elemento ci sono due scelte: lasciarlo fuori, o prenderlo.

```txt
                      []
            leave 1 /    \ take 1
                 []        [1]
         leave 2 / \       / \
              []   [2]  [1]   [1,2]
             / \   / \   / \   / \
            [] [3] ...            [1,2,3]
```

```ts
function subsets(items: number[]): number[][] {
  const result: number[][] = [];
  const current: number[] = [];
  function explore(index: number): void {
    if (index === items.length) {
      result.push([...current]); // a copy: current keeps changing
      return;
    }
    explore(index + 1);          // choice 1: leave items[index] out
    current.push(items[index]);  // choice 2: take it...
    explore(index + 1);
    current.pop();               // ...and undo, so the caller finds current as it left it
  }
  explore(0);
  return result;
}

console.log(JSON.stringify(subsets([1, 2, 3]))); // [[],[3],[2],[2,3],[1],[1,3],[1,2],[1,2,3]]
```

I sottoinsiemi sono 2³ = 8, e ognuno viene copiato in O(n): O(2ⁿ · n).

## Lo schema

Quasi ogni soluzione con il backtracking ha questa forma:

```ts nocheck
function explore(state) {
  if (state is a complete solution) {
    save a copy of it;
    return;
  }
  for (const choice of the choices still possible) {
    if (choice cannot lead to a solution) continue; // pruning
    apply the choice;
    explore(state);
    undo the choice;
  }
}
```

Tutti gli ordinamenti (permutazioni) di alcune lettere, con la stessa forma:

```ts
function permutations(letters: string[]): string[] {
  const result: string[] = [];
  const current: string[] = [];
  const used = new Array<boolean>(letters.length).fill(false);
  function explore(): void {
    if (current.length === letters.length) {
      result.push(current.join(''));
      return;
    }
    for (let i = 0; i < letters.length; i++) {
      if (used[i]) continue;
      used[i] = true;              // choose
      current.push(letters[i]);
      explore();                   // explore
      current.pop();               // undo
      used[i] = false;
    }
  }
  explore();
  return result;
}

console.log(permutations(['a', 'b', 'c']).join(' ')); // abc acb bac bca cab cba
```

n lettere hanno n! ordinamenti: 3 lettere ne danno 6, 10 lettere già 3.628.800.

## Potatura

La forza del backtracking è la **potatura** (pruning): appena una soluzione parziale non può essere completata, smetti di esplorare quel ramo. Un intero sottoalbero di scelte viene saltato con un solo `if`. Gli esercizi 2 e 3 lo mostrano: senza potatura proverebbero ogni possibilità; con la potatura, la maggior parte dei rami finisce dopo pochi passi.

## Errori comuni

- **Salvare `current` invece di una copia.** `result.push(current)` salva ogni volta lo stesso array; quando la ricerca finisce è vuoto, e così ogni "risultato". Salva `[...current]`.
- **Dimenticare di annullare.** Ogni `push` vuole il suo `pop`, ogni `add` il suo `delete`, in ordine inverso. Altrimenti una scelta si trascina nei rami successivi.
- **Risposte duplicate.** Se l'input ha valori ripetuti, la stessa risposta esce più volte. Ordina l'input e salta un valore uguale al precedente allo stesso livello.
- **Backtracking quando ti serve solo un conteggio o un valore migliore.** Se il problema chiede "in quanti modi" o "il minimo", e gli stessi sottoproblemi tornano, la [programmazione dinamica](../dynamic-programming-1d/) di solito è molto più veloce.

## Esercizi

### 1. Mai due 1 di fila (facile)

Elenca tutte le stringhe di `n` cifre binarie che non hanno mai due `1` uno accanto all'altro. `n = 3` → `000 001 010 100 101`.

<details>
<summary>Soluzione</summary>

```ts
function noAdjacentOnes(n: number): string[] {
  const result: string[] = [];
  function explore(current: string): void {
    if (current.length === n) {
      result.push(current);
      return;
    }
    explore(current + '0');
    if (!current.endsWith('1')) explore(current + '1'); // pruning: no "11"
  }
  explore('');
  return result;
}

console.log(noAdjacentOnes(3).join(' ')); // 000 001 010 100 101
```

Le stringhe non si possono modificare, quindi `current + '0'` è già un valore nuovo: non c'è niente da annullare. Con un array servirebbero `push` e `pop`.

**Come riconoscerlo:** "elenca tutti i…" con una regola sui vicini. Costruisci un carattere alla volta e controlla la regola prima di aggiungerlo. **Complessità:** al massimo O(2ⁿ · n) in tempo; profondità O(n).

</details>

### 2. Scelte che sommano a un obiettivo (medio)

Da una lista di numeri positivi diversi, elenca ogni gruppo (ogni numero usato al massimo una volta) che sommato dà `target`. `[2, 3, 5, 7]` con `target = 10` → `[2, 3, 5]` e `[3, 7]`.

<details>
<summary>Soluzione</summary>

Scegli il numero successivo da una posizione in poi, così ogni gruppo viene costruito in ordine crescente e non esce mai due volte. Con i numeri ordinati, appena uno è troppo grande lo sono anche tutti i successivi: `break`.

```ts
function picksToTarget(input: number[], target: number): number[][] {
  const nums = [...input].sort((a, b) => a - b);
  const result: number[][] = [];
  const current: number[] = [];
  function explore(start: number, remaining: number): void {
    if (remaining === 0) {
      result.push([...current]);
      return;
    }
    for (let i = start; i < nums.length; i++) {
      if (nums[i] > remaining) break; // pruning: the rest are even bigger
      current.push(nums[i]);
      explore(i + 1, remaining - nums[i]);
      current.pop();
    }
  }
  explore(0, target);
  return result;
}

console.log(JSON.stringify(picksToTarget([2, 3, 5, 7], 10))); // [[2,3,5],[3,7]]
console.log(JSON.stringify(picksToTarget([4, 6], 5)));        // []
```

**Come riconoscerlo:** "tutte le combinazioni" con una somma, e un input piccolo. `start` evita lo stesso gruppo in ordini diversi; l'ordinamento permette il `break`. **Complessità:** O(2ⁿ · n) nel caso peggiore, molto meno con la potatura.

</details>

### 3. Regine che non si attaccano (medio)

Su una scacchiera `n × n`, metti `n` regine in modo che nessuna coppia condivida una riga, una colonna o una diagonale. In quanti modi si può fare? `n = 4` → 2, `n = 6` → 4.

<details>
<summary>Soluzione</summary>

Una regina per riga, quindi la scelta a ogni livello è la colonna. Tre insiemi ricordano le colonne e i due tipi di diagonali già occupati: su una diagonale `row - col` è uguale per ogni cella, sull'altra lo è `row + col`.

```ts
function countQueens(n: number): number {
  const columns = new Set<number>();
  const diagonals = new Set<number>();     // row - col
  const antiDiagonals = new Set<number>(); // row + col
  let count = 0;
  function place(row: number): void {
    if (row === n) {
      count++;
      return;
    }
    for (let col = 0; col < n; col++) {
      if (columns.has(col) || diagonals.has(row - col) || antiDiagonals.has(row + col)) continue;
      columns.add(col);
      diagonals.add(row - col);
      antiDiagonals.add(row + col);
      place(row + 1);
      columns.delete(col);
      diagonals.delete(row - col);
      antiDiagonals.delete(row + col);
    }
  }
  place(0);
  return count;
}

console.log(countQueens(4)); // 2
console.log(countQueens(6)); // 4
```

Controllare una cella costa O(1) grazie agli insiemi. Senza potatura ci sarebbero nⁿ disposizioni da provare; con la potatura, la maggior parte delle righe finisce dopo poche colonne.

**Come riconoscerlo:** disporre dei pezzi con regole che vietano alcune combinazioni. Una decisione per livello, e vincoli controllati prima di ogni scelta. **Complessità:** sotto O(n!) in tempo, O(n) in spazio.

</details>

## Approfondimenti

- [Ricorsione e divide et impera](../../basics/recursion/)
- [BFS e DFS](../bfs-and-dfs/)
