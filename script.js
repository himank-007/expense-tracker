const STORAGE_KEY = "expense-tracker-transactions";

const form = document.getElementById("transactionForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const filterInput = document.getElementById("filter");
const message = document.getElementById("message");
const transactionsContainer = document.getElementById("transactions");
const emptyState = document.getElementById("emptyState");
const balanceElement = document.getElementById("balance");
const incomeTotalElement = document.getElementById("incomeTotal");
const expenseTotalElement = document.getElementById("expenseTotal");
const transactionCountElement = document.getElementById("transactionCount");

let transactions = loadTransactions();

function loadTransactions() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) {
    return [];
  }

  try {
    return JSON.parse(savedData);
  } catch (error) {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatMoney(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function setMessage(text, type) {
  message.textContent = text;
  message.className = type ? `message ${type}` : "message";
}

function addTransaction(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;

  if (!title || amount <= 0) {
    setMessage("Please enter a title and a valid amount.", "error");
    return;
  }

  const transaction = {
    id: Date.now(),
    title,
    amount,
    type,
    category,
    date: new Date().toISOString()
  };

  transactions.unshift(transaction);
  saveTransactions();
  form.reset();
  renderApp();
  setMessage("Transaction added successfully.", "success");
}

function deleteTransaction(id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  renderApp();
  setMessage("Transaction deleted.", "success");
}

function getFilteredTransactions() {
  const filterValue = filterInput.value;

  if (filterValue === "all") {
    return transactions;
  }

  return transactions.filter((transaction) => transaction.type === filterValue);
}

function updateSummary() {
  const incomeTotal = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const expenseTotal = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const balance = incomeTotal - expenseTotal;

  incomeTotalElement.textContent = formatMoney(incomeTotal);
  expenseTotalElement.textContent = formatMoney(expenseTotal);
  balanceElement.textContent = formatMoney(balance);
  transactionCountElement.textContent = transactions.length;
}

function renderTransactions() {
  const filteredTransactions = getFilteredTransactions();

  transactionsContainer.innerHTML = "";
  emptyState.hidden = filteredTransactions.length > 0;

  filteredTransactions.forEach((transaction) => {
    const item = document.createElement("article");
    item.className = `transaction ${transaction.type}`;

    const sign = transaction.type === "income" ? "+" : "-";

    item.innerHTML = `
      <div>
        <h3>${escapeHtml(transaction.title)}</h3>
        <p>${escapeHtml(transaction.category)} · ${formatDate(transaction.date)}</p>
      </div>
      <span class="amount ${transaction.type}">
        ${sign}${formatMoney(transaction.amount)}
      </span>
      <button class="delete-btn" type="button">Delete</button>
    `;

    item.querySelector(".delete-btn").addEventListener("click", () => {
      deleteTransaction(transaction.id);
    });

    transactionsContainer.appendChild(item);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

function renderApp() {
  updateSummary();
  renderTransactions();
}

form.addEventListener("submit", addTransaction);
filterInput.addEventListener("change", renderTransactions);

renderApp();
