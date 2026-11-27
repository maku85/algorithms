---
title: Programmazione dinamica 2D
description: Quando lo stato ha bisogno di due numeri, una tabella di righe e colonne (percorsi su griglie, confronto tra due stringhe, lo zaino).
sidebar:
  order: 8
---

## Cosa e perché

A volte un solo numero non basta a descrivere un sottoproblema. Una cella di una griglia ha bisogno di una riga e di una colonna. Confrontare due stringhe richiede una posizione in ciascuna. Uno zaino richiede "quali oggetti" e "quanto spazio resta". Allora la tabella ha **due dimensioni**: `dp[i][j]`.

La [ricetta](../dynamic-programming-1d/) non cambia: lo stato in una frase, la ricorrenza, i casi base, l'ordine, dove sta la risposta. Solo la tabella è più grande, e il costo di solito è O(righe · colonne).

## Esempio minimo

Quanti percorsi vanno dalla cella in alto a sinistra a quella in basso a destra di una griglia, muovendosi solo a destra o in basso, senza attraversare le celle bloccate (`#`)?

```ts
function countPaths(grid: string[]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  // paths[r][c] = the number of ways to reach cell (r, c)
  const paths: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '#') continue; // blocked: 0 ways
      if (r === 0 && c === 0) {
        paths[r][c] = 1;
        continue;
      }
      const fromAbove = r > 0 ? paths[r - 1][c] : 0;
      const fromLeft = c > 0 ? paths[r][c - 1] : 0;
      paths[r][c] = fromAbove + fromLeft;
    }
  }
  return paths[rows - 1][cols - 1];
}

console.log(countPaths(['...', '...', '...'])); // 6
console.log(countPaths(['...', '.#.', '...'])); // 2
```

Ogni cella si raggiunge o dall'alto o da sinistra, quindi il suo conteggio è la somma di quei due. Riempire riga per riga, da sinistra a destra, garantisce che siano entrambi pronti. Costo: O(righe · colonne).

`Array.from({ length: rows }, () => new Array(cols).fill(0))` crea un array **diverso** per ogni riga. Vedi il primo errore comune per capire perché conta.

## Due stringhe

La sottosequenza comune più lunga: la sequenza di caratteri più lunga che compare in entrambe le stringhe, nello stesso ordine, non per forza contigua. È l'idea dietro agli strumenti di `diff`.

```ts
function longestCommon(a: string, b: string): number {
  // common[i][j] = the answer for the first i characters of a and the first j of b
  const common = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) common[i][j] = common[i - 1][j - 1] + 1; // use both
      else common[i][j] = Math.max(common[i - 1][j], common[i][j - 1]);   // drop one
    }
  }
  return common[a.length][b.length];
}

console.log(longestCommon('pancake', 'cupcake')); // 5
console.log(longestCommon('abc', 'xyz'));         // 0
```

Guarda gli ultimi caratteri. Se sono uguali, possono essere la fine della sottosequenza comune: uno in più della risposta senza entrambi. Se no, almeno uno dei due non viene usato: toglilo, e tieni la migliore delle due opzioni.

La tabella ha una riga e una colonna in più delle stringhe: la riga 0 e la colonna 0 rappresentano "il prefisso vuoto", la cui risposta è 0. Per questo il codice legge `a[i - 1]`: `common[i]` riguarda i primi i caratteri, l'ultimo dei quali sta all'indice i − 1.

## Errori comuni

- **`new Array(rows).fill(new Array(cols).fill(0))`.** Crea **un solo** array riga e mette lo stesso in ogni riga: scrivere una cella cambia tutta la colonna. Usa `Array.from` con una funzione, come sopra.
- **Errori di uno con i prefissi.** Con una tabella di dimensione (n + 1) × (m + 1), la cella `[i][j]` riguarda i primi i e j caratteri: i caratteri sono `a[i - 1]` e `b[j - 1]`.
- **L'ordine di riempimento sbagliato.** Ogni cella deve leggere solo celle già riempite. Se legge sopra e a sinistra, vai riga per riga, da sinistra a destra.
- **Troppa memoria.** Due stringhe di 100.000 caratteri danno una tabella di 10 miliardi di celle. Quando ogni riga legge solo la precedente, tieni solo due righe: O(m) in spazio.
- **Avere bisogno della soluzione, non solo del suo valore.** La tabella dà la lunghezza; per avere la sottosequenza vera, torna indietro dall'ultima cella, seguendo la scelta che ha prodotto ogni valore.

## Esercizi

### 1. Il percorso più economico su una griglia (facile)

Ogni cella di una griglia ha un costo. Muovendoti solo a destra o in basso, qual è il costo totale più basso dalla cella in alto a sinistra a quella in basso a destra, contando entrambi gli estremi? `[[2, 1, 4], [3, 8, 1], [6, 1, 2]]` → 10 (2 → 1 → 4 → 1 → 2).

<details>
<summary>Soluzione</summary>

```ts
function cheapestPath(cost: number[][]): number {
  const rows = cost.length;
  const cols = cost[0].length;
  // best[r][c] = the lowest cost to reach (r, c), including its own cost
  const best = Array.from({ length: rows }, () => new Array<number>(cols).fill(Infinity));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 && c === 0) best[r][c] = cost[r][c];
      else {
        const fromAbove = r > 0 ? best[r - 1][c] : Infinity;
        const fromLeft = c > 0 ? best[r][c - 1] : Infinity;
        best[r][c] = cost[r][c] + Math.min(fromAbove, fromLeft);
      }
    }
  }
  return best[rows - 1][cols - 1];
}

console.log(cheapestPath([[2, 1, 4], [3, 8, 1], [6, 1, 2]])); // 10
```

Stessa forma di `countPaths`, con `min` al posto della somma. Fuori dalla griglia il costo è `Infinity`, quindi `min` non lo sceglie mai.

**Come riconoscerlo:** una griglia, mosse solo in alcune direzioni, un minimo o un massimo. **Complessità:** O(righe · colonne) in tempo e in spazio.

</details>

### 2. Quante modifiche (medio)

La distanza di modifica (edit distance) tra due parole è il numero minimo di modifiche di un carattere (inserire, cancellare, sostituire) che trasformano una nell'altra. `"sunday"` → `"saturday"` ne richiede 3. Scrivi `editDistance(a, b)`.

<details>
<summary>Soluzione</summary>

Stato: `edits[i][j]` = le modifiche per trasformare i primi i caratteri di `a` nei primi j di `b`. Se gli ultimi caratteri sono uguali, non costano niente. Altrimenti, l'ultima modifica era una di tre: sostituire, cancellare da `a`, inserire in `a`.

```ts
function editDistance(a: string, b: string): number {
  const edits = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) edits[i][0] = i; // delete all i characters
  for (let j = 0; j <= b.length; j++) edits[0][j] = j; // insert all j characters
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        edits[i][j] = edits[i - 1][j - 1];
      } else {
        edits[i][j] = 1 + Math.min(
          edits[i - 1][j - 1], // replace a[i - 1] with b[j - 1]
          edits[i - 1][j],     // delete a[i - 1]
          edits[i][j - 1],     // insert b[j - 1]
        );
      }
    }
  }
  return edits[a.length][b.length];
}

console.log(editDistance('sunday', 'saturday')); // 3
console.log(editDistance('', 'abc'));            // 3
```

I casi base non sono zeri: trasformare i caratteri in una stringa vuota richiede i cancellazioni.

**Come riconoscerlo:** due stringhe, e "il minor numero di modifiche", "quanto si somigliano". Lo stato è un prefisso di ciascuna. **Complessità:** O(n · m) in tempo e in spazio.

</details>

### 3. Riempire uno zaino (medio)

Hai degli oggetti con un peso e un valore, e uno zaino che regge al massimo `capacity`. Ogni oggetto si può prendere una volta o per niente. Qual è il valore totale più alto che ci sta? Pesi `[1, 3, 4, 5]`, valori `[1, 4, 5, 7]`, capacità 7 → 9 (gli oggetti di peso 3 e 4).

<details>
<summary>Soluzione</summary>

Stato: `best[i][w]` = il valore più alto usando solo i primi i oggetti, con capacità w. L'oggetto i − 1 o resta fuori (`best[i - 1][w]`) o viene preso, se ci sta (`best[i - 1][w - weight] + value`).

```ts
function bestBackpack(weights: number[], values: number[], capacity: number): number {
  const n = weights.length;
  const best = Array.from({ length: n + 1 }, () => new Array<number>(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      best[i][w] = best[i - 1][w]; // leave item i - 1 out
      if (weights[i - 1] <= w) {
        best[i][w] = Math.max(best[i][w], best[i - 1][w - weights[i - 1]] + values[i - 1]);
      }
    }
  }
  return best[n][capacity];
}

console.log(bestBackpack([1, 3, 4, 5], [1, 4, 5, 7], 7)); // 9
```

Un greedy per valore rispetto al peso prenderebbe prima l'oggetto di peso 5 (7 / 5 = 1,4), poi quello di peso 1: valore 8, non 9.

**Come riconoscerlo:** scegliere un sottoinsieme di oggetti sotto un limite (peso, budget, tempo), per massimizzare un totale. Una dimensione per gli oggetti, una per il limite. **Complessità:** O(n · capacità) in tempo e in spazio.

</details>

## Approfondimenti

- [Programmazione dinamica 1D](../dynamic-programming-1d/): la ricetta
- [Greedy](../greedy/)
