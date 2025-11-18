const toggleBtn = document.getElementById("toggleModeBtn");
const calculator = document.getElementById("calculator");

toggleBtn.addEventListener("click", () => {
  if (calculator.classList.contains("light-mode")) {
    calculator.classList.remove("light-mode");
    calculator.classList.add("dark-mode");
    toggleBtn.textContent = "Switch to Light Mode";
    document.body.style.background = "#222328"; // dark background
  } else {
    calculator.classList.remove("dark-mode");
    calculator.classList.add("light-mode");
    toggleBtn.textContent = "Switch to Dark Mode";
    document.body.style.background = "#e0e1e6"; // light background
  }
});

const equationElem = document.getElementById("calcEquation");
const resultElem = document.getElementById("calcResult");
const keys = document.querySelectorAll(".calc-btn");

let currentInput = "0";
let prevInput = null;
let operator = null;
let resultCalculated = false;

function updateDisplay() {
  // Format numbers with commas where appropriate
  function formatNumber(num) {
    let [intPart, decPart] = num.split(".");
    intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return decPart !== undefined ? `${intPart}.${decPart}` : intPart;
  }

  equationElem.textContent =
    prevInput !== null
      ? formatNumber(prevInput) +
        (operator ? ` ${operator} ` : "") +
        formatNumber(currentInput)
      : formatNumber(currentInput);
  resultElem.textContent = currentInput;
}

// Evaluate expression safely
function calculate(n1, op, n2) {
  const a = parseFloat(n1);
  const b = parseFloat(n2);

  if (isNaN(a) || isNaN(b)) return null;

  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return b === 0 ? "Error" : a / b;
    default:
      return b;
  }
}

keys.forEach((key) => {
  key.addEventListener("click", () => {
    const digit = key.dataset.digit;
    const action = key.dataset.action;

    if (digit !== undefined) {
      if (resultCalculated) {
        // Start fresh after result
        currentInput = digit === "." ? "0." : digit;
        resultCalculated = false;
      } else {
        // Prevent multiple decimals
        if (digit === "." && currentInput.includes(".")) return;
        if (currentInput === "0" && digit !== ".") {
          currentInput = digit;
        } else {
          currentInput += digit;
        }
      }
    } else if (action !== undefined) {
      switch (action) {
        case "clear":
          currentInput = "0";
          prevInput = null;
          operator = null;
          resultCalculated = false;
          break;

        case "plus-minus":
          if (currentInput !== "0") {
            currentInput = (parseFloat(currentInput) * -1).toString();
          }
          break;

        case "percent":
          currentInput = (parseFloat(currentInput) / 100).toString();
          break;

        case "add":
        case "subtract":
        case "multiply":
        case "divide":
          if (operator && !resultCalculated) {
            // chain calculation: compute previous operation first
            const tempResult = calculate(prevInput, operator, currentInput);
            if (tempResult === "Error") {
              currentInput = "Error";
              prevInput = null;
              operator = null;
              resultCalculated = true;
              updateDisplay();
              return;
            }
            prevInput = tempResult.toString();
            currentInput = "0";
          } else {
            prevInput = currentInput;
            currentInput = "0";
          }
          operator =
            action === "add"
              ? "+"
              : action === "subtract"
              ? "−"
              : action === "multiply"
              ? "×"
              : "÷";
          resultCalculated = false;
          break;

        case "equals":
          if (operator && prevInput !== null) {
            const tempResult = calculate(prevInput, operator, currentInput);
            if (tempResult === "Error") {
              currentInput = "Error";
            } else {
              // Format to max 10 decimal digits to avoid float precision weirdness
              currentInput = parseFloat(tempResult.toFixed(10)).toString();
            }
            prevInput = null;
            operator = null;
            resultCalculated = true;
          }
          break;

        default:
          break;
      }
    }
    updateDisplay();
  });
});

// Keyboard support
window.addEventListener("keydown", (event) => {
  const key = event.key;

  // Map keys to calculator buttons or actions:
  const keyMap = {
    0: "0",
    1: "1",
    2: "2",
    3: "3",
    4: "4",
    5: "5",
    6: "6",
    7: "7",
    8: "8",
    9: "9",
    ".": ".",

    "+": "add",
    "-": "subtract",
    "*": "multiply",
    "/": "divide",
    Enter: "equals",
    "=": "equals",
    Backspace: "backspace", // optional
    Escape: "clear",
  };

  // Numpad keys come in as same characters, but code-wise can come as NumpadX
  // So also check event.code for Numpad digits and operators
  const numpadKeyMap = {
    Numpad0: "0",
    Numpad1: "1",
    Numpad2: "2",
    Numpad3: "3",
    Numpad4: "4",
    Numpad5: "5",
    Numpad6: "6",
    Numpad7: "7",
    Numpad8: "8",
    Numpad9: "9",
    NumpadDecimal: ".",
    NumpadAdd: "add",
    NumpadSubtract: "subtract",
    NumpadMultiply: "multiply",
    NumpadDivide: "divide",
    NumpadEnter: "equals",
  };

  function pressKey(actionOrDigit) {
    // Simulate button press logic by dispatching event on buttons or calling handler directly

    if (
      ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "."].includes(
        actionOrDigit
      )
    ) {
      // Digit button pressed
      if (resultCalculated) {
        currentInput = actionOrDigit === "." ? "0." : actionOrDigit;
        resultCalculated = false;
      } else {
        if (actionOrDigit === "." && currentInput.includes(".")) return;
        if (currentInput === "0" && actionOrDigit !== ".") {
          currentInput = actionOrDigit;
        } else {
          currentInput += actionOrDigit;
        }
      }
    } else if (actionOrDigit === "clear") {
      currentInput = "0";
      prevInput = null;
      operator = null;
      resultCalculated = false;
    } else if (actionOrDigit === "plus-minus") {
      if (currentInput !== "0") {
        currentInput = (parseFloat(currentInput) * -1).toString();
      }
    } else if (actionOrDigit === "percent") {
      currentInput = (parseFloat(currentInput) / 100).toString();
    } else if (
      ["add", "subtract", "multiply", "divide"].includes(actionOrDigit)
    ) {
      if (operator && !resultCalculated) {
        const tempResult = calculate(prevInput, operator, currentInput);
        if (tempResult === "Error") {
          currentInput = "Error";
          prevInput = null;
          operator = null;
          resultCalculated = true;
          updateDisplay();
          return;
        }
        prevInput = tempResult.toString();
        currentInput = "0";
      } else {
        prevInput = currentInput;
        currentInput = "0";
      }
      operator =
        actionOrDigit === "add"
          ? "+"
          : actionOrDigit === "subtract"
          ? "−"
          : actionOrDigit === "multiply"
          ? "×"
          : "÷";
      resultCalculated = false;
    } else if (actionOrDigit === "equals") {
      if (operator && prevInput !== null) {
        const tempResult = calculate(prevInput, operator, currentInput);
        if (tempResult === "Error") {
          currentInput = "Error";
        } else {
          currentInput = parseFloat(tempResult.toFixed(10)).toString();
        }
        prevInput = null;
        operator = null;
        resultCalculated = true;
      }
    } else if (actionOrDigit === "backspace") {
      if (resultCalculated) {
        currentInput = "0";
        resultCalculated = false;
      } else {
        if (currentInput.length > 1) {
          currentInput = currentInput.slice(0, -1);
          if (currentInput === "-" || currentInput === "") currentInput = "0";
        } else {
          currentInput = "0";
        }
      }
    }
    updateDisplay();
  }

  if (key in keyMap) {
    event.preventDefault();
    pressKey(keyMap[key]);
  } else if (event.code in numpadKeyMap) {
    event.preventDefault();
    pressKey(numpadKeyMap[event.code]);
  }
});

// Initialize display
updateDisplay();
