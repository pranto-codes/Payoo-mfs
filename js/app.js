/* =========================================
   PAYOO — WALLET APPLICATION
   Demo project only. No real transactions.
========================================= */

const DEMO_PIN = "3769";
const DEMO_PHONE = "2207007";
const STARTING_BALANCE = 89400;

const STORAGE_KEY = "payooWalletState";

const actionModal = document.getElementById("actionModal");
const transactionForm = document.getElementById("transactionForm");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const recipientField = document.getElementById("recipientField");
const recipientInput = document.getElementById("recipient");
const amountInput = document.getElementById("amount");
const pinInput = document.getElementById("transactionPin");
const transactionError = document.getElementById("transactionError");
const toast = document.getElementById("toast");

let currentAction = "add";
let toastTimeout;

/* =========================================
   STORAGE
========================================= */

function getWalletState() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (savedState) {
      const parsedState = JSON.parse(savedState);

      if (
        typeof parsedState.balance === "number" &&
        Array.isArray(parsedState.transactions)
      ) {
        return parsedState;
      }
    }
  } catch (error) {
    console.error("Could not read wallet data:", error);
  }

  return {
    balance: STARTING_BALANCE,
    transactions: [],
  };
}

let wallet = getWalletState();

function saveWalletState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
  } catch (error) {
    console.error("Could not save wallet data:", error);
    showToast("Unable to save wallet data in this browser.");
  }
}

/* =========================================
   AUTHENTICATION CHECK
========================================= */

if (sessionStorage.getItem("payooDemoLoggedIn") !== "true") {
  window.location.href = "index.html";
}

/* =========================================
   HELPERS
========================================= */

function formatMoney(amount) {
  return Number(amount).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(function () {
    toast.classList.remove("show");
  }, 3000);
}

/* =========================================
   BALANCE AND TRANSACTION DISPLAY
========================================= */

function updateBalance() {
  document.getElementById("balance").textContent = formatMoney(wallet.balance);
}

function getTransactionIcon(type) {
  const icons = {
    "Add Money": "＋",
    "Cash Out": "↗",
    "Transfer Money": "⇄",
    "Pay Bill": "▤",
    Bonus: "✳",
  };

  return icons[type] || "↔";
}

function getTransactionClass(type) {
  if (type === "Add Money" || type === "Bonus") {
    return "income";
  }

  return "expense";
}

function createTransactionHTML(transaction) {
  const transactionClass = getTransactionClass(transaction.type);
  const icon = getTransactionIcon(transaction.type);

  const sign =
    transaction.type === "Add Money" || transaction.type === "Bonus"
      ? "+"
      : "-";

  const details = transaction.details
    ? `<span>${escapeHTML(transaction.details)}</span>`
    : "";

  return `
    <div class="transaction-item">
      <div class="transaction-info">
        <div class="transaction-icon ${transactionClass}">
          ${icon}
        </div>

        <div>
          <strong>${escapeHTML(transaction.type)}</strong>
          <span>${escapeHTML(formatDate(transaction.date))}</span>
          ${details}
        </div>
      </div>

      <div class="transaction-amount ${transactionClass}">
        ${sign} ৳${formatMoney(transaction.amount)}
      </div>
    </div>
  `;
}

function renderTransactions() {
  const recentContainer = document.getElementById("recentTransactions");
  const allContainer = document.getElementById("allTransactions");

  const emptyRecent = document.getElementById("emptyRecent");
  const emptyAll = document.getElementById("emptyAll");

  const historyCount = document.getElementById("historyCount");

  const transactions = wallet.transactions;

  recentContainer.innerHTML = "";
  allContainer.innerHTML = "";

  if (transactions.length === 0) {
    emptyRecent.hidden = false;
    emptyAll.hidden = false;
  } else {
    emptyRecent.hidden = true;
    emptyAll.hidden = true;

    const recentTransactions = transactions.slice(0, 5);

    recentContainer.innerHTML = recentTransactions
      .map(createTransactionHTML)
      .join("");

    allContainer.innerHTML = transactions.map(createTransactionHTML).join("");
  }

  historyCount.textContent =
    transactions.length +
    (transactions.length === 1 ? " transaction" : " transactions");
}

function refreshDashboard() {
  updateBalance();
  renderTransactions();
}

/* =========================================
   MODAL
========================================= */

const actionSettings = {
  add: {
    title: "Add money",
    description: "Add funds to your Payoo wallet.",
    recipient: false,
  },

  cashout: {
    title: "Cash out",
    description: "Withdraw money from your wallet.",
    recipient: false,
  },

  transfer: {
    title: "Transfer money",
    description: "Send money to another wallet.",
    recipient: true,
  },

  bill: {
    title: "Pay bill",
    description: "Make a bill payment from your wallet.",
    recipient: true,
  },

  bonus: {
    title: "Get bonus",
    description: "Add a demo bonus to your wallet.",
    recipient: false,
  },
};

function openModal(action) {
  const settings = actionSettings[action];

  if (!settings) return;

  currentAction = action;

  modalTitle.textContent = settings.title;
  modalDescription.textContent = settings.description;

  recipientField.hidden = !settings.recipient;

  if (action === "bill") {
    document.querySelector("#recipientField .field-label").textContent =
      "Bill reference / provider";
    recipientInput.placeholder = "Enter bill reference or provider";
  } else {
    document.querySelector("#recipientField .field-label").textContent =
      "Recipient phone number";
    recipientInput.placeholder = "Enter phone number";
  }

  transactionForm.reset();
  transactionError.textContent = "";

  actionModal.hidden = false;

  setTimeout(function () {
    amountInput.focus();
  }, 50);
}

function closeModal() {
  actionModal.hidden = true;
  transactionForm.reset();
  transactionError.textContent = "";
}

/* =========================================
   TRANSACTION PROCESSING
========================================= */

function addTransaction(type, amount, details = "") {
  const transaction = {
    id: Date.now(),
    type,
    amount,
    details,
    date: new Date().toISOString(),
  };

  wallet.transactions.unshift(transaction);

  saveWalletState();
  refreshDashboard();
}

function processTransaction(event) {
  event.preventDefault();

  transactionError.textContent = "";

  const amount = Number(amountInput.value);
  const pin = pinInput.value.trim();
  const recipient = recipientInput.value.trim();

  if (!Number.isFinite(amount) || amount <= 0) {
    transactionError.textContent = "Enter a valid amount greater than zero.";
    return;
  }

  if (pin !== DEMO_PIN) {
    transactionError.textContent = "Incorrect PIN. Please try again.";
    return;
  }

  if (currentAction === "transfer" || currentAction === "bill") {
    if (!recipient) {
      transactionError.textContent =
        "Please enter the required recipient or reference.";
      return;
    }
  }

  if (
    currentAction === "transfer" &&
    recipient.replace(/\s/g, "") === DEMO_PHONE
  ) {
    transactionError.textContent =
      "You cannot transfer money to your own demo account.";
    return;
  }

  if (
    currentAction === "cashout" ||
    currentAction === "transfer" ||
    currentAction === "bill"
  ) {
    if (amount > wallet.balance) {
      transactionError.textContent = "Insufficient wallet balance.";
      return;
    }
  }

  let transactionType = "";
  let transactionDetails = "";

  switch (currentAction) {
    case "add":
      wallet.balance += amount;
      transactionType = "Add Money";
      transactionDetails = "Added to wallet";
      break;

    case "cashout":
      wallet.balance -= amount;
      transactionType = "Cash Out";
      transactionDetails = "Wallet withdrawal";
      break;

    case "transfer":
      wallet.balance -= amount;
      transactionType = "Transfer Money";
      transactionDetails = "To: " + recipient;
      break;

    case "bill":
      wallet.balance -= amount;
      transactionType = "Pay Bill";
      transactionDetails = "Reference: " + recipient;
      break;

    case "bonus":
      wallet.balance += amount;
      transactionType = "Bonus";
      transactionDetails = "Demo bonus credited";
      break;

    default:
      transactionError.textContent = "Invalid transaction type.";
      return;
  }

  addTransaction(transactionType, amount, transactionDetails);

  closeModal();

  showToast(transactionType + " successful! ৳" + formatMoney(amount));
}

/* =========================================
   NAVIGATION
========================================= */

function switchView(viewName) {
  const overviewView = document.getElementById("overviewView");
  const transactionsView = document.getElementById("transactionsView");
  const pageTitle = document.getElementById("pageTitle");

  const isOverview = viewName === "overview";

  overviewView.hidden = !isOverview;
  transactionsView.hidden = isOverview;

  pageTitle.textContent = isOverview ? "Overview" : "Transactions";

  document.querySelectorAll("[data-view]").forEach(function (button) {
    button.classList.toggle("active", button.dataset.view === viewName);
  });
}

/* =========================================
   EVENT LISTENERS
========================================= */

// Open wallet services
document.querySelectorAll("[data-action]").forEach(function (button) {
  button.addEventListener("click", function () {
    openModal(button.dataset.action);
  });
});

// Switch dashboard pages
document.querySelectorAll("[data-view]").forEach(function (button) {
  button.addEventListener("click", function () {
    switchView(button.dataset.view);
  });
});

// Submit transaction
transactionForm.addEventListener("submit", processTransaction);

// Close modal
document.getElementById("closeModal").addEventListener("click", closeModal);

// Close modal by clicking outside the card
actionModal.addEventListener("click", function (event) {
  if (event.target === actionModal) {
    closeModal();
  }
});

// Close modal with Escape
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !actionModal.hidden) {
    closeModal();
  }
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", function () {
  sessionStorage.removeItem("payooDemoLoggedIn");
  window.location.href = "index.html";
});

/* =========================================
   DATE AND INITIALIZATION
========================================= */

document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString("en-BD", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

refreshDashboard();
