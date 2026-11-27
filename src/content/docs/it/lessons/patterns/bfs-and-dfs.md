---
title: BFS e DFS
description: I due modi di visitare un grafo, perché la BFS trova i cammini più brevi, e il flood fill sulle griglie.
sidebar:
  order: 4
---

## Cosa e perché

Per rispondere a quasi ogni domanda su un grafo (B si raggiunge da A? quanti gruppi separati ci sono? qual è il percorso più breve?) bisogna **visitarlo**: partire da un nodo e raggiungere ogni nodo collegato, ognuno una volta. Ci sono due ordini possibili:

- **DFS** (depth-first search, visita in profondità): segui un percorso finché si può, poi torna indietro e prova il ramo successivo. Si scrive con la ricorsione o con uno [stack](../../data-structures/stacks-and-queues/).
- **BFS** (breadth-first search, visita in ampiezza): prima tutti i vicini del punto di partenza, poi i loro vicini, e così via, ad anelli di distanza crescente. Si scrive con una coda.

Entrambe costano O(V + E): ogni nodo e ogni arco vengono guardati una volta. La differenza è l'**ordine**, ed è l'ordine che fa trovare alla BFS i cammini più brevi.

## Esempio minimo

```ts
//   a — b
//   |   |
//   c — d — e
const network = new Map<string, string[]>([
  ['a', ['b', 'c']],
  ['b', ['a', 'd']],
  ['c', ['a', 'd']],
  ['d', ['b', 'c', 'e']],
  ['e', ['d']],
]);

function dfs(graph: Map<string, string[]>, start: string): string[] {
  const visited = new Set<string>();
  const order: string[] = [];
  function visit(node: string): void {
    if (visited.has(node)) return;
    visited.add(node);
    order.push(node);
    for (const next of graph.get(node) ?? []) visit(next);
  }
  visit(start);
  return order;
}

function bfs(graph: Map<string, string[]>, start: string): string[] {
  const visited = new Set([start]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) { // an index instead of shift()
    for (const next of graph.get(queue[head]) ?? []) {
      if (!visited.has(next)) {
        visited.add(next); // mark when it enters the queue, not when it leaves
        queue.push(next);
      }
    }
  }
  return queue; // everything that entered the queue, in visit order
}

console.log(dfs(network, 'a').join(' ')); // a b d c e
console.log(bfs(network, 'a').join(' ')); // a b c d e
```

La DFS va a → b → d, poi da d raggiunge c, e solo alla fine e. La BFS prende i vicini di a (b, c), poi i nodi a distanza 2 (d), poi a distanza 3 (e).

L'insieme `visited` non è facoltativo: il grafo ha un ciclo (a, b, d, c), e senza di lui la visita girerebbe in tondo per sempre.

## Cammino minimo con la BFS

In un grafo **senza pesi**, la BFS raggiunge i nodi in ordine di distanza dalla partenza. Quindi la prima volta che raggiunge un nodo, ha trovato la strada più breve per arrivarci. Su una griglia, il numero di mosse da una cella all'altra:

```ts
type Cell = [number, number];

function shortestMoves(grid: string[], start: Cell, end: Cell): number {
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const distance = new Map<string, number>([[start.join(','), 0]]);
  const queue: Cell[] = [start];
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    const d = distance.get(`${r},${c}`)!;
    if (r === end[0] && c === end[1]) return d;
    for (const [dr, dc] of moves) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      const inside = nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length;
      if (!inside || grid[nr][nc] === '#' || distance.has(key)) continue;
      distance.set(key, d + 1); // the distance map is also the visited set
      queue.push([nr, nc]);
    }
  }
  return -1; // the end was never reached
}

const maze = [
  '..#.',
  '.#..',
  '...#',
  '#...',
];
console.log(shortestMoves(maze, [0, 0], [0, 3])); // 7
console.log(shortestMoves(maze, [0, 0], [3, 3])); // 6
console.log(shortestMoves(maze, [0, 0], [0, 2])); // -1
```

Anche la DFS troverebbe **un** percorso, ma non per forza il più breve.

## Quale usare

| Domanda | Usa |
|---|---|
| cammino più breve, meno passi, nodo più vicino (senza pesi) | BFS |
| "dopo quanti turni" con qualcosa che si diffonde da più punti | BFS da tutti i punti insieme (esercizio 3) |
| si raggiunge?, quanti gruppi, visitare tutto | una qualsiasi; la DFS è più breve da scrivere |
| tutti i percorsi, combinazioni, annullare scelte | DFS ([backtracking](../backtracking/)) |

## Errori comuni

- **Nessun insieme dei visitati.** Su un grafo con cicli la visita non finisce mai; su una griglia, le celle vengono visitate molte volte.
- **Segnare come visitato quando un nodo esce dalla coda.** Così lo stesso nodo può entrare in coda più volte, da vicini diversi. Segnalo quando **entra**.
- **`shift()` per la coda.** Rende la BFS O(n²) su input grandi. Usa un indice, come sopra.
- **Ricorsione profonda.** Una DFS ricorsiva su una griglia 1000 × 1000 può arrivare a un milione di chiamate e riempire lo stack. Per input grandi, usa un ciclo con uno stack tuo (esercizio 1).
- **DFS per il cammino minimo.** Trova un percorso, spesso lungo. "Meno passi" vuol dire BFS.

## Esercizi

### 1. Ci posso arrivare? (facile)

Scrivi `canReach(graph, from, to)` con un ciclo e uno stack tuo invece della ricorsione. In `network`: a → e è raggiungibile.

<details>
<summary>Soluzione</summary>

```ts
function canReach(graph: Map<string, string[]>, from: string, to: string): boolean {
  const visited = new Set([from]);
  const stack = [from];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node === to) return true;
    for (const next of graph.get(node) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        stack.push(next);
      }
    }
  }
  return false;
}

const islands = new Map<string, string[]>([['x', ['y']], ['y', ['x']], ['z', []]]);
console.log(canReach(network, 'a', 'e')); // true
console.log(canReach(islands, 'x', 'z')); // false
```

Sostituisci lo stack con una coda (un array letto con un indice) e lo stesso codice diventa una BFS.

**Come riconoscerlo:** "esiste un percorso", "sono collegati". Va bene qualsiasi visita; quella iterativa non riempie mai lo stack. **Complessità:** O(V + E) in tempo, O(V) in spazio.

</details>

### 2. Quanti campi (medio)

Una mappa è una griglia di `#` (campo) e `.` (acqua). Le celle di campo che si toccano sopra, sotto, a sinistra o a destra appartengono allo stesso campo. Conta i campi.

```txt
##..
#..#
..##
#...
```

Qui la risposta è 3.

<details>
<summary>Soluzione</summary>

Scorri la griglia. Ogni volta che trovi una cella di campo non ancora visitata, è un campo nuovo: contalo, poi visita tutto il campo così che le sue altre celle non vengano contate di nuovo. Si chiama **flood fill** (riempimento).

```ts
function countFields(grid: string[]): number {
  const visited = new Set<string>();
  function fill(r: number, c: number): void {
    const key = `${r},${c}`;
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return;
    if (grid[r][c] !== '#' || visited.has(key)) return;
    visited.add(key);
    fill(r - 1, c);
    fill(r + 1, c);
    fill(r, c - 1);
    fill(r, c + 1);
  }
  let fields = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === '#' && !visited.has(`${r},${c}`)) {
        fields++;
        fill(r, c);
      }
    }
  }
  return fields;
}

console.log(countFields(['##..', '#..#', '..##', '#...'])); // 3
console.log(countFields(['....']));                        // 0
```

**Come riconoscerlo:** "quanti gruppi", "regioni collegate", "isole". Una visita per gruppo, avviata da ogni cella non ancora visitata. **Complessità:** O(righe · colonne) in tempo e in spazio.

</details>

### 3. Quanto in fretta si sparge la notizia (medio)

In una griglia, `K` è una persona che conosce la notizia, `P` una persona che non la conosce, `.` un posto vuoto. Ogni minuto, ogni persona che sa la dice a chi le sta accanto (sopra, sotto, a sinistra, a destra). Dopo quanti minuti lo sanno tutti? Restituisci -1 se qualcuno non lo saprà mai.

<details>
<summary>Soluzione</summary>

Fai partire una BFS da **tutte** le `K` insieme: mettile tutte in coda a distanza 0. Gli anelli della BFS sono allora esattamente i minuti.

```ts
function minutesToSpread(grid: string[]): number {
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const minute = new Map<string, number>();
  const queue: Cell[] = [];
  let waiting = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 'K') {
        minute.set(`${r},${c}`, 0);
        queue.push([r, c]);
      } else if (grid[r][c] === 'P') {
        waiting++;
      }
    }
  }
  let last = 0;
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    const m = minute.get(`${r},${c}`)!;
    for (const [dr, dc] of moves) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (grid[nr]?.[nc] !== 'P' || minute.has(key)) continue; // outside, empty, or already told
      minute.set(key, m + 1);
      last = m + 1;
      waiting--;
      queue.push([nr, nc]);
    }
  }
  return waiting === 0 ? last : -1;
}

console.log(minutesToSpread(['KPP', 'P.P', 'PPP'])); // 4
console.log(minutesToSpread(['K.P']));               // -1
```

`grid[nr]?.[nc]` restituisce `undefined` fuori dalla griglia, quindi un solo confronto controlla anche i bordi.

**Come riconoscerlo:** qualcosa che si diffonde di un passo per turno da più punti insieme. **BFS a più sorgenti**: tutti i punti di partenza in coda a distanza 0. **Complessità:** O(righe · colonne) in tempo e in spazio.

</details>

## Approfondimenti

- [Grafi](../../data-structures/graphs/): come salvare il grafo che visiti
- [Alberi](../../data-structures/trees/): la visita pre-order è una DFS, quella per livelli è una BFS
- [Visualgo: graph traversal](https://visualgo.net/en/dfsbfs) (in inglese): DFS e BFS passo per passo
