---
title: Alberi
description: Alberi binari, i quattro modi di visitarli e gli alberi binari di ricerca.
sidebar:
  order: 5
---

## Cosa e perché

Un **albero** è una struttura di nodi in cui ogni nodo ha dei figli, e ogni nodo tranne quello in cima, la **radice** (root), ha esattamente un genitore. Un nodo senza figli è una **foglia**. L'**altezza** è il numero di livelli. Le cartelle di un disco, l'HTML di una pagina e l'organigramma di un'azienda sono alberi.

In un **albero binario** ogni nodo ha al massimo due figli, `left` e `right`. È il tipo usato in quasi tutti i problemi da colloquio. La maggior parte si risolve con la [ricorsione](../../basics/recursion/): la risposta per un nodo si costruisce dalle risposte dei suoi due figli.

## Esempio minimo

```ts
type TreeNode = { value: number; left: TreeNode | null; right: TreeNode | null };

function leaf(value: number): TreeNode {
  return { value, left: null, right: null };
}

//        8
//      /   \
//     3     10
//    / \      \
//   1   6      14
const root: TreeNode = {
  value: 8,
  left: { value: 3, left: leaf(1), right: leaf(6) },
  right: { value: 10, left: null, right: leaf(14) },
};

function height(node: TreeNode | null): number {
  if (node === null) return 0;
  return 1 + Math.max(height(node.left), height(node.right));
}

console.log(height(root)); // 3
```

## Quattro modi di visitare un albero

Le tre visite **in profondità** (depth-first) scendono lungo un ramo fino in fondo prima di passare oltre. Cambiano solo **quando** viene gestito il nodo stesso: prima dei figli (pre-order), tra i due (in-order) o dopo (post-order).

```ts
function preorder(node: TreeNode | null, out: number[] = []): number[] {
  if (node === null) return out;
  out.push(node.value);
  preorder(node.left, out);
  preorder(node.right, out);
  return out;
}

function inorder(node: TreeNode | null, out: number[] = []): number[] {
  if (node === null) return out;
  inorder(node.left, out);
  out.push(node.value);
  inorder(node.right, out);
  return out;
}

function postorder(node: TreeNode | null, out: number[] = []): number[] {
  if (node === null) return out;
  postorder(node.left, out);
  postorder(node.right, out);
  out.push(node.value);
  return out;
}

console.log(preorder(root));  // [ 8, 3, 1, 6, 10, 14 ]
console.log(inorder(root));   // [ 1, 3, 6, 8, 10, 14 ]
console.log(postorder(root)); // [ 1, 6, 3, 14, 10, 8 ]
```

La quarta è **in ampiezza** (BFS, breadth-first), o per livelli: tutti i nodi di un livello, poi il livello successivo. Funziona come una [coda](../stacks-and-queues/): qui ogni livello è un array, e i figli di un livello diventano il livello successivo.

```ts
function levels(start: TreeNode | null): number[][] {
  const result: number[][] = [];
  let current = start === null ? [] : [start];
  while (current.length > 0) {
    result.push(current.map((node) => node.value));
    const next: TreeNode[] = [];
    for (const node of current) {
      if (node.left !== null) next.push(node.left);
      if (node.right !== null) next.push(node.right);
    }
    current = next;
  }
  return result;
}

console.log(levels(root)); // [ [ 8 ], [ 3, 10 ], [ 1, 6, 14 ] ]
```

Quale usare? Post-order quando un nodo ha bisogno dei risultati dei figli (altezza, dimensioni). Pre-order per copiare o stampare un albero dall'alto. Per livelli per le domande "per livello" e per il nodo più vicino alla radice.

## Alberi binari di ricerca

L'albero qui sopra segue una regola: per ogni nodo, tutti i valori a sinistra sono più piccoli e tutti quelli a destra più grandi. È un **albero binario di ricerca** (BST, binary search tree). La ricerca segue un solo percorso dalla radice, come quando indovini un numero con "più alto" o "più basso":

```ts
function contains(start: TreeNode | null, target: number): boolean {
  let node = start;
  while (node !== null) {
    if (target === node.value) return true;
    node = target < node.value ? node.left : node.right;
  }
  return false;
}

function insert(node: TreeNode | null, value: number): TreeNode {
  if (node === null) return leaf(value);
  if (value < node.value) node.left = insert(node.left, value);
  else node.right = insert(node.right, value);
  return node;
}

console.log(contains(root, 6), contains(root, 7)); // true false

let balanced: TreeNode | null = null;
for (const value of [4, 2, 6, 1, 3, 5, 7]) balanced = insert(balanced, value);
let skewed: TreeNode | null = null;
for (const value of [1, 2, 3, 4, 5, 6, 7]) skewed = insert(skewed, value);
console.log(height(balanced), height(skewed)); // 3 7
```

Ricerca e inserimento costano O(h), dove h è l'altezza. Con gli stessi sette valori, l'ordine di inserimento decide tutto: un albero **bilanciato** ha altezza circa log n, quindi O(log n); inserire valori già ordinati dà un albero che in realtà è una lista concatenata, quindi O(n). Le librerie vere usano alberi auto-bilanciati (red-black, AVL) che ruotano i nodi per restare bilanciati. Non dovrai scriverne uno, ma è bene sapere che esistono. JavaScript non ha un albero ordinato integrato.

Nota anche che **la visita in-order di un BST dà i valori ordinati**: `[1, 3, 6, 8, 10, 14]` qui sopra.

## Errori comuni

- **Dimenticare l'albero vuoto.** Ogni funzione ricorsiva su un albero comincia con `if (node === null)`. Decidi cosa restituisce un albero vuoto (0, un array vuoto, `true`).
- **Controllare un BST solo rispetto ai figli.** Ogni nodo va confrontato con **tutti** i suoi antenati, non solo con il genitore (esercizio 2).
- **Dare per scontato O(log n).** Vale solo se l'albero è bilanciato. Se il problema non lo dice, il caso peggiore è O(n).
- **Profondità della ricorsione.** Un albero sbilanciato con 100.000 nodi riempie lo stack. Per alberi molto profondi, usa un ciclo con uno stack tuo.

## Esercizi

### 1. Contare le foglie (facile)

Scrivi `countLeaves(node)`. L'albero `root` qui sopra ha 3 foglie: 1, 6 e 14.

<details>
<summary>Soluzione</summary>

```ts
function countLeaves(node: TreeNode | null): number {
  if (node === null) return 0;
  if (node.left === null && node.right === null) return 1;
  return countLeaves(node.left) + countLeaves(node.right);
}

console.log(countLeaves(root)); // 3
console.log(countLeaves(null)); // 0
```

**Come riconoscerlo:** una domanda su tutto l'albero la cui risposta è una somma delle risposte dei due sottoalberi. **Complessità:** O(n) in tempo, O(h) di spazio per lo stack.

</details>

### 2. È davvero un BST? (medio)

Scrivi `isBST(node)`. Attenzione: nell'albero qui sotto ogni nodo è corretto rispetto ai suoi figli, ma **non** è un BST, perché 4 si trova nel sottoalbero destro di 5.

```txt
    5
   / \
  3   8
     /
    4
```

<details>
<summary>Soluzione</summary>

Passa verso il basso l'intervallo di valori ammessi per ogni nodo. Andando a sinistra, il valore corrente diventa il massimo; andando a destra, diventa il minimo.

```ts
function isBST(node: TreeNode | null, min = -Infinity, max = Infinity): boolean {
  if (node === null) return true;
  if (node.value <= min || node.value >= max) return false;
  return isBST(node.left, min, node.value) && isBST(node.right, node.value, max);
}

const tricky: TreeNode = {
  value: 5,
  left: leaf(3),
  right: { value: 8, left: leaf(4), right: null },
};

console.log(isBST(root));   // true
console.log(isBST(tricky)); // false
```

Un'altra soluzione corretta: una visita in-order deve dare valori strettamente crescenti.

**Come riconoscerlo:** una regola che coinvolge un nodo e tutti i suoi antenati. Passa il vincolo verso il basso come parametri. **Complessità:** O(n) in tempo, O(h) di spazio per lo stack.

</details>

### 3. L'antenato comune più vicino in un BST (medio)

Dati due valori presenti in un BST, restituisci il valore del loro antenato comune più vicino: il nodo più profondo che li ha entrambi nel suo sottoalbero (un nodo conta come antenato di se stesso). In `root`: 1 e 6 → 3, 1 e 14 → 8, 10 e 14 → 10. Usa la regola del BST per non visitare tutto l'albero.

<details>
<summary>Soluzione</summary>

Dalla radice: se entrambi i valori sono più piccoli, la risposta è a sinistra; se sono entrambi più grandi, è a destra. Altrimenti si separano qui (o uno dei due è questo nodo), e questa è la risposta.

```ts
function commonAncestor(start: TreeNode, a: number, b: number): number {
  let node: TreeNode | null = start;
  while (node !== null) {
    if (a < node.value && b < node.value) node = node.left;
    else if (a > node.value && b > node.value) node = node.right;
    else return node.value;
  }
  throw new Error('values not in the tree');
}

console.log(commonAncestor(root, 1, 6));   // 3
console.log(commonAncestor(root, 1, 14));  // 8
console.log(commonAncestor(root, 10, 14)); // 10
```

**Come riconoscerlo:** un BST e una domanda su dove si trovano dei valori. Ogni confronto scarta metà dell'albero, come in una ricerca. **Complessità:** O(h) in tempo, O(1) in spazio.

</details>

## Approfondimenti

- [Ricorsione e divide et impera](../../basics/recursion/)
- [Visualgo: binary search tree](https://visualgo.net/en/bst) (in inglese): inserimenti, ricerche e rotazioni passo per passo
