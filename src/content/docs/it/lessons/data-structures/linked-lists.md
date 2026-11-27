---
title: Liste concatenate
description: Nodi che puntano al successivo, invertire una lista, e la tecnica del puntatore lento e veloce.
sidebar:
  order: 4
---

## Cosa e perché

Una **lista concatenata** (linked list) è una catena di nodi: ogni nodo contiene un valore e un riferimento al nodo successivo. L'ultimo punta a `null`. La lista in sé è solo il riferimento al primo nodo, la **testa** (head).

| Operazione | Array | Lista concatenata |
|---|---|---|
| leggere l'i-esimo elemento | O(1) | O(n): si cammina dalla testa |
| aggiungere o togliere in testa | O(n) | O(1) |
| aggiungere o togliere dopo un nodo che hai già | O(n) | O(1) |
| cercare un valore | O(n) | O(n) |

Una cosa va detta onestamente: in JavaScript non scriverai quasi mai una lista concatenata nel codice vero. Gli array sono più veloci nella pratica, perché i loro elementi stanno vicini in memoria. Le liste contano per due motivi: escono spesso nei colloqui, come prova di lavoro attento con i riferimenti, e sono un pezzo di altre strutture (una cache LRU è una Map più una lista doppiamente concatenata).

## Esempio minimo

```ts
type ListNode = { value: number; next: ListNode | null };

function fromArray(values: number[]): ListNode | null {
  let head: ListNode | null = null;
  for (let i = values.length - 1; i >= 0; i--) head = { value: values[i], next: head };
  return head;
}

function toArray(head: ListNode | null): number[] {
  const values: number[] = [];
  for (let node = head; node !== null; node = node.next) values.push(node.value);
  return values;
}

const list = fromArray([1, 2, 3]);
console.log(toArray(list)); // [ 1, 2, 3 ]

// Add at the front: O(1), no element moves.
const longer: ListNode = { value: 0, next: list };
console.log(toArray(longer)); // [ 0, 1, 2, 3 ]
```

Il `for` di `toArray` è il ciclo che scriverai in ogni problema sulle liste: parti dalla testa, segui `next` fino a `null`.

## Invertire una lista

L'esercizio più comune, e il miglior allenamento nello spostare riferimenti. Scorri la lista e gira ogni freccia:

```ts
function reverseList(head: ListNode | null): ListNode | null {
  let previous: ListNode | null = null;
  let current = head;
  while (current !== null) {
    const next = current.next; // save it before overwriting
    current.next = previous;   // turn the arrow around
    previous = current;
    current = next;
  }
  return previous; // the old tail is the new head
}

console.log(toArray(reverseList(fromArray([1, 2, 3, 4])))); // [ 4, 3, 2, 1 ]
```

Quando lavori con i riferimenti, disegna scatole e frecce su carta e aggiornale riga per riga. In un colloquio, fallo ad alta voce.

## Puntatore lento e veloce

Due riferimenti scorrono la lista a velocità diverse: `slow` un nodo per passo, `fast` due. Quando `fast` arriva alla fine, `slow` è a metà. Se la lista torna su se stessa, prima o poi `fast` raggiunge `slow` da dietro. Gli esercizi 1 e 2 usano questa idea.

## Errori comuni

- **Perdere il resto della lista.** Scrivere `current.next = previous` prima di aver salvato `current.next` taglia la lista. Prima salva, poi sovrascrivi.
- **Dimenticare `null`.** Ogni `node.next.value` può fallire se `node.next` è `null`. Controlla la fine nella condizione del ciclo: `while (fast !== null && fast.next !== null)`.
- **Codice speciale per la testa.** Aggiungere o togliere il primo nodo spesso richiede un `if` tutto suo. Un **nodo fittizio** (dummy) prima della testa lo elimina (esercizio 3).
- **Scorrere una lista con un ciclo.** `toArray` su una lista che torna su se stessa non finisce mai. Se i cicli sono possibili, rilevali prima.

## Esercizi

### 1. Il nodo centrale (facile)

Restituisci il valore del nodo centrale, scorrendo la lista una volta sola. Con un numero pari di nodi, restituisci il secondo dei due centrali. `1 → 2 → 3 → 4 → 5` → 3, `1 → 2 → 3 → 4` → 3.

<details>
<summary>Soluzione</summary>

```ts
function middleValue(head: ListNode): number {
  let slow = head;
  let fast: ListNode | null = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next!; // fast is ahead, so slow.next exists
    fast = fast.next.next;
  }
  return slow.value;
}

console.log(middleValue(fromArray([1, 2, 3, 4, 5])!)); // 3
console.log(middleValue(fromArray([1, 2, 3, 4])!));    // 3
```

La soluzione semplice conta prima i nodi, poi cammina fino a metà: due passate, sempre O(n), e va bene dirla per prima.

**Come riconoscerlo:** "il centro", "il k-esimo dalla fine", "in una passata" su una lista. Due puntatori che si muovono a velocità diverse, o a distanza fissa. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 2. La lista torna indietro? (medio)

Per un bug, l'ultimo nodo di una lista punta a un nodo precedente, quindi la lista non finisce mai. Scrivi `hasCycle(head)` con O(1) di spazio in più.

<details>
<summary>Soluzione</summary>

```ts
function hasCycle(head: ListNode | null): boolean {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) return true; // fast caught up from behind
  }
  return false; // fast reached the end: no cycle
}

const looped = fromArray([1, 2, 3, 4])!;
looped.next!.next!.next!.next = looped.next; // 4 points back to 2
console.log(hasCycle(looped));               // true
console.log(hasCycle(fromArray([1, 2, 3]))); // false
```

Dentro il ciclo, `fast` si avvicina a `slow` di un nodo a ogni passo, quindi non può scavalcarlo: devono incontrarsi. Funziona anche un Set dei nodi visitati, ma usa O(n) di spazio.

**Come riconoscerlo:** "ciclo", "torna indietro", "non finisce mai", con un limite sulla memoria. **Complessità:** O(n) in tempo, O(1) in spazio.

</details>

### 3. Fondere due liste ordinate (medio)

Fondi due liste ordinate in un'unica lista ordinata, riusando i loro nodi (nessun nodo nuovo, tranne uno di supporto).

<details>
<summary>Soluzione</summary>

Un **nodo fittizio** dà al risultato un punto di partenza fisso, così attaccare il primo nodo non è un caso speciale.

```ts
function mergeSorted(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy: ListNode = { value: 0, next: null };
  let tail = dummy;
  while (a !== null && b !== null) {
    if (a.value <= b.value) {
      tail.next = a;
      tail = a;
      a = a.next;
    } else {
      tail.next = b;
      tail = b;
      b = b.next;
    }
  }
  tail.next = a ?? b; // attach what is left of the longer list
  return dummy.next;
}

const merged = mergeSorted(fromArray([1, 4, 6]), fromArray([2, 3, 7, 8]));
console.log(toArray(merged).join(' '));                  // 1 2 3 4 6 7 8
console.log(toArray(mergeSorted(null, fromArray([5])))); // [ 5 ]
```

È lo stesso `merge` del [merge sort](../../basics/recursion/), con i riferimenti al posto degli indici.

**Come riconoscerlo:** una nuova lista costruita nodo per nodo, dove il primo nodo richiederebbe un `if` tutto suo. **Complessità:** O(n + m) in tempo, O(1) di spazio in più.

</details>

## Approfondimenti

- [Stack e code](../stacks-and-queues/)
- [Visualgo: linked list](https://visualgo.net/en/list) (in inglese): guarda inserimenti e rimozioni passo per passo
