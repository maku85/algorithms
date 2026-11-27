---
title: Grafi
description: Nodi e archi, come salvare un grafo (lista di adiacenza, matrice), e le griglie viste come grafi.
sidebar:
  order: 7
---

## Cosa e perché

Un **grafo** è un insieme di **nodi** (detti anche vertici) collegati da **archi**. Alberi e liste concatenate sono grafi particolari; un grafo generico può avere cicli e nodi con un numero qualsiasi di collegamenti.

- **Non orientato**: l'arco vale nei due sensi. L'amicizia: se Ana è amica di Bo, Bo è amico di Ana.
- **Orientato**: l'arco ha un verso. Seguire qualcuno sui social, "il compito A deve venire prima del compito B".
- **Pesato**: ogni arco ha un numero. Le distanze su una mappa stradale, i prezzi dei voli.

Molti problemi da colloquio sono grafi travestiti: un labirinto, una rete di computer, le dipendenze tra pacchetti, una scacchiera. Il primo passo è vedere il grafo; il secondo è salvarlo bene. Visitarlo (BFS, DFS) è l'argomento della lezione su [BFS e DFS](../../patterns/bfs-and-dfs/).

## Esempio minimo

Di solito i grafi arrivano come lista di archi. Per lavorarci, trasforma la lista in una **lista di adiacenza**: per ogni nodo, la lista dei suoi vicini.

```ts
type Edge = [string, string];

function buildGraph(edges: Edge[]): Map<string, string[]> {
  const graph = new Map<string, string[]>();
  for (const [a, b] of edges) {
    if (!graph.has(a)) graph.set(a, []);
    if (!graph.has(b)) graph.set(b, []);
    graph.get(a)!.push(b);
    graph.get(b)!.push(a); // undirected: store both directions
  }
  return graph;
}

const friends = buildGraph([['ana', 'bo'], ['ana', 'cy'], ['bo', 'cy'], ['cy', 'dan']]);
console.log(friends.get('cy')); // [ 'ana', 'bo', 'dan' ]
console.log(friends.size);      // 4
```

Per un grafo orientato, togli il secondo `push`: l'arco `[a, b]` va solo da `a` a `b`.

## Lista di adiacenza o matrice?

L'altra forma comune è la **matrice di adiacenza**: una tabella in cui `matrix[i][j]` vale 1 se c'è un arco dal nodo `i` al nodo `j`.

```ts
// The same friends as a matrix, with ana, bo, cy, dan numbered 0 to 3.
const matrix = [
  [0, 1, 1, 0],
  [1, 0, 1, 0],
  [1, 1, 0, 1],
  [0, 0, 1, 0],
];
console.log(matrix[0][3] === 1); // false: ana and dan are not friends
```

Con V nodi ed E archi:

| | Lista di adiacenza | Matrice |
|---|---|---|
| memoria | O(V + E) | O(V²) |
| "c'è un arco da a a b?" | O(vicini di a) | O(1) |
| visitare tutti i vicini di a | O(vicini di a) | O(V) |

I grafi reali di solito sono **sparsi**: ogni nodo ha pochi archi, molti meno di V. Per questo la lista di adiacenza è la scelta predefinita. Usa una matrice solo quando il grafo è piccolo o quasi ogni coppia è collegata.

## Le griglie sono grafi

Una griglia (un labirinto, una mappa, un'immagine) è un grafo che non serve costruire: ogni cella è un nodo, e i suoi vicini sono le celle sopra, sotto, a sinistra e a destra. Ti serve solo una funzione che li elenchi, restando dentro i bordi:

```ts
const steps = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // up, down, left, right

function gridNeighbors(grid: string[], row: number, col: number): [number, number][] {
  const result: [number, number][] = [];
  for (const [dr, dc] of steps) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length) result.push([r, c]);
  }
  return result;
}

const maze = [
  '..#',
  '.#.',
  '...',
];
console.log(gridNeighbors(maze, 0, 0)); // [ [ 1, 0 ], [ 0, 1 ] ]
console.log(gridNeighbors(maze, 1, 1).length); // 4
```

Quando un problema parla di celle, stanze, isole o percorsi su una scacchiera, pensa "grafo".

## Grafi pesati

Con i pesi, salva il peso accanto a ogni vicino: `Map<string, { to: string; weight: number }[]>`. Il cammino minimo in un grafo pesato si trova con l'**algoritmo di Dijkstra**, che usa un [heap](../heaps/) per ripartire sempre dal nodo più vicino non ancora visitato. Nei colloqui per ruoli junior e mid capita di rado, e qui non è trattato; il cammino minimo **senza** pesi è una BFS, spiegata nella lezione su [BFS e DFS](../../patterns/bfs-and-dfs/).

## Errori comuni

- **Dimenticare l'altro verso.** In un grafo non orientato, un arco salvato una volta sola fa sparire metà dei percorsi.
- **Dimenticare i nodi senza archi.** Un nodo che non compare in nessun arco non è nella Map. Se il problema dà una lista di nodi, aggiungili tutti prima.
- **Nessun insieme dei "visitati".** A differenza degli alberi, i grafi possono avere cicli: una visita senza traccia dei nodi visitati non finisce mai.
- **Uscire dalla griglia.** Controlla i bordi prima di leggere `grid[r][c]`: `grid[-1]` è `undefined`, e leggerci `[c]` fa fallire il programma.
- **Righe e colonne scambiate.** Decidi una volta per tutte che il primo indice è la riga (`grid[row][col]`) e mantienilo ovunque.

## Esercizi

### 1. La persona con più collegamenti (facile)

Data una lista di amicizie, restituisci la persona con più amici. In caso di parità, restituisci quella che compare per prima nella lista degli archi.

<details>
<summary>Soluzione</summary>

Non servono nemmeno i vicini, solo quanti sono: il **grado** di ogni nodo.

```ts
function mostConnected(edges: Edge[]): string {
  const degree = new Map<string, number>();
  for (const [a, b] of edges) {
    degree.set(a, (degree.get(a) ?? 0) + 1);
    degree.set(b, (degree.get(b) ?? 0) + 1);
  }
  let best = '';
  let bestDegree = -1;
  for (const [person, d] of degree) {
    if (d > bestDegree) {
      best = person;
      bestDegree = d;
    }
  }
  return best;
}

console.log(mostConnected([['ana', 'bo'], ['ana', 'cy'], ['bo', 'cy'], ['cy', 'dan']])); // cy
```

La regola sulla parità funziona perché una Map mantiene l'ordine di inserimento e il confronto è `>`, non `>=`.

**Come riconoscerlo:** una domanda sul numero di collegamenti di ogni nodo, non sui percorsi. **Complessità:** O(E) in tempo, O(V) in spazio.

</details>

### 2. L'account seguito da tutti (medio)

In un gruppo di `n` persone numerate da 1 a `n`, la coppia `[a, b]` vuol dire "a segue b". Trova la persona seguita da **tutte** le altre che non segue **nessuno**. Restituisci -1 se non esiste.

<details>
<summary>Soluzione</summary>

È un grafo orientato. Conta, per ogni persona, gli archi in entrata (chi la segue) e in uscita (chi segue).

```ts
function findFollowedByAll(n: number, follows: [number, number][]): number {
  const followers = new Array<number>(n + 1).fill(0); // index 0 unused
  const following = new Array<number>(n + 1).fill(0);
  for (const [a, b] of follows) {
    following[a]++;
    followers[b]++;
  }
  for (let person = 1; person <= n; person++) {
    if (followers[person] === n - 1 && following[person] === 0) return person;
  }
  return -1;
}

console.log(findFollowedByAll(4, [[1, 3], [2, 3], [4, 3]]));         // 3
console.log(findFollowedByAll(4, [[1, 3], [2, 3], [4, 3], [3, 1]])); // -1
```

**Come riconoscerlo:** una relazione orientata, e un nodo definito da quanti archi entrano ed escono. **Complessità:** O(n + E) in tempo, O(n) in spazio.

</details>

### 3. Quanto è lunga la recinzione (medio)

Una mappa è una griglia di `#` (campo) e `.` (acqua). Le celle di campo formano un unico pezzo. Una recinzione corre lungo ogni lato di una cella di campo che tocca l'acqua o il bordo della mappa. Quanto è lunga la recinzione, contando un'unità per lato di cella?

```txt
.#..
###.
.#..
```

Qui la risposta è 12.

<details>
<summary>Soluzione</summary>

Ogni cella di campo ha 4 lati. Ogni lato condiviso con un'altra cella di campo non ha bisogno di recinzione.

```ts
function fenceLength(grid: string[]): number {
  let length = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== '#') continue;
      length += 4;
      for (const [nr, nc] of gridNeighbors(grid, r, c)) {
        if (grid[nr][nc] === '#') length--; // a side shared with field
      }
    }
  }
  return length;
}

console.log(fenceLength(['.#..', '###.', '.#..'])); // 12
console.log(fenceLength(['#']));                    // 4
```

Non serve nessuna visita: ogni cella guarda solo i suoi quattro vicini. `gridNeighbors` esclude già le celle fuori dalla mappa, quindi i lati sul bordo contano come recinzione.

**Come riconoscerlo:** una griglia e una proprietà di ogni cella che dipende solo dai vicini. Usa la funzione dei vicini, e tieni BFS/DFS per le domande su regioni collegate o percorsi. **Complessità:** O(righe · colonne) in tempo, O(1) di spazio in più.

</details>

## Approfondimenti

- [Alberi](../trees/)
- [Heap](../heaps/)
- [Visualgo: graph data structures](https://visualgo.net/en/graphds) (in inglese): lo stesso grafo come matrice, lista di adiacenza e lista di archi
