const prevEl = document.getElementById("prev");
const currEl = document.getElementById("curr");
const keysEl = document.querySelector(".keys");

let firstValue = null;
let operator = null;
let waitingSecond = false;
let hasError = false;

function setCurrent(text) {
  currEl.textContent = text;
}

function setPrevious(text) {
  prevEl.textContent = text;
}

function clearAll() {
  firstValue = null;
  operator = null;
  waitingSecond = false;
  hasError = false;
  setPrevious("");
  setCurrent("0");
}

function backspace() {
  if (hasError) return;
  if (waitingSecond) return;

  const curr = currEl.textContent;
  if (curr.length <= 1) {
    setCurrent("0");
    return;
  }
  setCurrent(curr.slice(0, -1));
}

function inputDigit(digit) {
  if (hasError) return;

  const curr = currEl.textContent;

  if (waitingSecond) {
    setCurrent(digit);
    waitingSecond = false;
    return;
  }

  if (curr === "0") {
    setCurrent(digit);
  } else {
    setCurrent(curr + digit);
  }
}

function inputDecimal() {
  if (hasError) return;

  const curr = currEl.textContent;

  if (waitingSecond) {
    setCurrent("0.");
    waitingSecond = false;
  } else if (!curr.includes(".")) {
    setCurrent(curr + ".");
  }
}

function compute(a, op, b) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? null : a / b;
    default: return b;
  }
}

function formatNumber(num) {
  return String(num);
}

function handleOperator(nextOp) {
  if (hasError) return;

  const currValue = Number(currEl.textContent);

  if (operator && !waitingSecond) {
    const result = compute(firstValue, operator, currValue);

    if (result === null) {
      hasError = true;
      setPrevious("Error: división entre 0");
      setCurrent("Error");
      return;
    }

    firstValue = result;
    setCurrent(formatNumber(result));
  } else if (firstValue === null) {
    firstValue = currValue;
  }

  operator = nextOp;
  waitingSecond = true;
  setPrevious(`${formatNumber(firstValue)} ${symbolForOp(operator)}`);
}

function symbolForOp(op) {
  if (op === "*") return "×";
  if (op === "/") return "÷";
  return op;
}

function handleEquals() {
  if (hasError) return;
  if (operator === null || firstValue === null) return;
  if (waitingSecond) return;

  const secondValue = Number(currEl.textContent);

  const result = compute(firstValue, operator, secondValue);
  if (result === null) {
    hasError = true;
    setPrevious("Error: división entre 0");
    setCurrent("Error");
    return;
  }

  setPrevious(`${formatNumber(firstValue)} ${symbolForOp(operator)} ${formatNumber(secondValue)} =`);
  setCurrent(formatNumber(result));

  firstValue = result;
  operator = null;
  waitingSecond = true;
}

keysEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const num = btn.dataset.num;
  const op = btn.dataset.op;
  const action = btn.dataset.action;

  if (num !== undefined) inputDigit(num);
  else if (op) handleOperator(op);
  else if (action === "equals") handleEquals();
  else if (action === "clear") clearAll();
  else if (action === "decimal") inputDecimal();
  else if (action === "backspace") backspace();
});

document.addEventListener("keydown", (e) => {
  const k = e.key;

  if (k >= "0" && k <= "9") {
    inputDigit(k);
    return;
  }

  if (k === ".") {
    inputDecimal();
    return;
  }

  if (k === "+" || k === "-" || k === "*" || k === "/") {
    handleOperator(k);
    return;
  }

  if (k === "Enter" || k === "=") {
    e.preventDefault();
    handleEquals();
    return;
  }

  if (k === "Escape") {
    clearAll();
    return;
  }

  if (k === "Backspace") {
    backspace();
  }
});

clearAll();
