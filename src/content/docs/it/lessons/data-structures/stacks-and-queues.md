---
title: Stack e code
description: L'ultimo entrato esce per primo, il primo entrato esce per primo, come costruirli in JavaScript, e lo stack monotono.
sidebar:
  order: 3
---

## Cosa e perché

Entrambi contengono elementi in attesa di essere elaborati. La differenza è **quale esce per primo**:

- **Stack** (pila): l'ultimo elemento aggiunto esce per primo (LIFO, *last in, first out*). Come una pila di piatti. Si usa per l'annulla, per abbinare le parentesi, e dal runtime stesso per le chiamate di funzione ([lo stack delle chiamate](../../basics/recursion/)).
- **Coda** (queue): il primo elemento aggiunto esce per primo (FIFO, *first in, first out*). Come una fila allo sportello. Si usa per i compiti in ordine e per la BFS, la visita di un grafo livello per livello.

Entrambi devono aggiungere e togliere in O(1). Con gli array di JavaScript è facile per uno stack e serve un piccolo trucco per una coda.

## Esempio minimo

Uno stack è un array usato solo con `push` e `pop`, entrambi O(1). Il problema classico: le parentesi sono bilanciate?

```ts
const opening = new Map([[')', '('], [']', '['], ['}', '{']]);

function isBalanced(text: string): boolean {
  const open: string[] = [];
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      open.push(char);
    } else if (opening.has(char)) {
      if (open.pop() !== opening.get(char)) return false; // wrong or missing opener
    }
  }
  return open.length === 0; // nothing left open
}

console.log(isBalanced('{a[b](c)}')); // true
console.log(isBalanced('(]'));        // false
console.log(isBalanced('(('));        // false
```

L'ultima parentesi aperta è la prima che deve essere chiusa: è esattamente LIFO.

## Una coda senza `shift`

`shift()` è O(n), perché sposta tutti gli elementi (vedi [Big-O](../../basics/big-o/), esercizio 3). Una coda tiene invece un indice al primo elemento:

```ts
class Queue<T> {
  #items: T[] = [];
  #head = 0; // index of the next item to come out

  enqueue(item: T): void {
    this.#items.push(item);
  }

  dequeue(): T | undefined {
    if (this.#head === this.#items.length) return undefined;
    const item = this.#items[this.#head];
    this.#head++;
    return item;
  }

  get size(): number {
    return this.#items.length - this.#head;
  }
}

const tasks = new Queue<string>();
tasks.enqueue('wash');
tasks.enqueue('dry');
tasks.enqueue('fold');
console.log(tasks.dequeue(), tasks.dequeue()); // wash dry
console.log(tasks.size);                       // 1
```

Gli elementi già usciti restano nell'array. Per un colloquio o un compito breve va bene; una coda che gira per ore taglierebbe ogni tanto la parte già letta. Una struttura che aggiunge e toglie da **entrambe** le estremità è una *deque* (double-ended queue): JavaScript non ne ha una integrata, e serve di rado.

## Errori comuni

- **`shift()` in un ciclo.** Trasforma un algoritmo O(n) in O(n²). Usa un indice, oppure la classe qui sopra.
- **`pop()` su uno stack vuoto.** Restituisce `undefined`, senza errori. In `isBalanced` è proprio questo che fa restituire `false` a `')'` da solo: assicurati che il tuo codice lo gestisca apposta, non per fortuna.
- **Dimenticare il controllo finale.** Dopo il ciclo, uno stack non vuoto spesso vuol dire "qualcosa non è mai stato chiuso".
- **Scegliere quello sbagliato.** "Il più recente" vuol dire stack. "In ordine di arrivo" vuol dire coda.

## Esercizi

### 1. Backspace (facile)

Nel testo digitato da un utente, `#` vuol dire "backspace": cancella il carattere precedente, se c'è. Scrivi `applyBackspaces(text)`. `"ab#c"` → `"ac"`, `"a##b"` → `"b"`.

<details>
<summary>Soluzione</summary>

```ts
function applyBackspaces(text: string): string {
  const typed: string[] = [];
  for (const char of text) {
    if (char === '#') typed.pop(); // pop on an empty stack does nothing
    else typed.push(char);
  }
  return typed.join('');
}

console.log(applyBackspaces('ab#c')); // ac
console.log(applyBackspaces('a##b')); // b
```

**Come riconoscerlo:** un'azione che annulla **la più recente**. **Complessità:** O(n) in tempo, O(n) in spazio.

</details>

### 2. Calcolatrice senza parentesi (medio)

Nella notazione postfissa l'operatore viene dopo i suoi due numeri: `"3 4 + 2 *"` vuol dire `(3 + 4) * 2`. Non servono parentesi. Scrivi `evaluatePostfix(expression)` con `+`, `-` e `*`, e i token separati da spazi.

<details>
<summary>Soluzione</summary>

```ts
function evaluatePostfix(expression: string): number {
  const numbers: number[] = [];
  for (const token of expression.split(' ')) {
    if (token === '+' || token === '-' || token === '*') {
      const right = numbers.pop()!; // the last number pushed is the right operand
      const left = numbers.pop()!;
      if (token === '+') numbers.push(left + right);
      else if (token === '-') numbers.push(left - right);
      else numbers.push(left * right);
    } else {
      numbers.push(Number(token));
    }
  }
  return numbers[0];
}

console.log(evaluatePostfix('3 4 + 2 *')); // 14
console.log(evaluatePostfix('10 2 3 * -')); // 4
```

Attenzione all'ordine: il primo `pop` dà l'operando di **destra**. Con `-`, scambiarli cambia il risultato.

**Come riconoscerlo:** ogni operazione usa i risultati più recenti. **Complessità:** O(n) in tempo, O(n) in spazio. Una calcolatrice vera controllerebbe anche l'input non valido (troppi pochi numeri, token sconosciuti).

</details>

### 3. Giorni fino a un giorno più caldo (medio)

`temps[i]` è la temperatura del giorno `i`. Per ogni giorno, quanti giorni bisogna aspettare per uno più caldo? Scrivi 0 se non arriva mai. `[20, 22, 21, 19, 25, 18]` → `[1, 3, 2, 1, 0, 0]`. Fallo in O(n).

<details>
<summary>Soluzione</summary>

Tieni uno stack dei giorni ancora **in attesa** di un giorno più caldo. Le loro temperature scendono dal fondo verso la cima: è uno **stack monotono**. Ogni nuovo giorno dà la risposta a tutti i giorni in attesa più freddi di lui.

```ts
function daysUntilWarmer(temps: number[]): number[] {
  const answer = new Array<number>(temps.length).fill(0);
  const waiting: number[] = []; // indices of days without an answer yet
  for (let today = 0; today < temps.length; today++) {
    while (waiting.length > 0 && temps[waiting[waiting.length - 1]] < temps[today]) {
      const day = waiting.pop()!;
      answer[day] = today - day;
    }
    waiting.push(today);
  }
  return answer;
}

console.log(daysUntilWarmer([20, 22, 21, 19, 25, 18])); // [ 1, 3, 2, 1, 0, 0 ]
```

Come nell'ultimo esercizio di [Hash map e set](../hash-maps-and-sets/), il `while` dentro il `for` non lo rende O(n²): ogni giorno entra nello stack una volta ed esce al massimo una volta.

**Come riconoscerlo:** "il prossimo elemento più grande (o più piccolo)" per ogni posizione. Due cicli annidati danno O(n²); lo stack monotono dà O(n). **Complessità:** O(n) in tempo, O(n) in spazio.

</details>

## Approfondimenti

- [Ricorsione e divide et impera](../../basics/recursion/)
- [MDN: Private properties](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties) (in inglese): la sintassi `#items`
- [Visualgo: linked list, stack, queue](https://visualgo.net/en/list) (in inglese)
