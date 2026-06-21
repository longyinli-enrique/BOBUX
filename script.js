const signinScreen = document.querySelector("#signinScreen");
const signinForm = document.querySelector("#signinForm");
const dashboard = document.querySelector("#dashboard");
const displayName = document.querySelector("#displayName");
const allowanceForm = document.querySelector("#allowanceForm");
const allowanceInput = document.querySelector("#allowance");
const spentTotal = document.querySelector("#spentTotal");
const leftTotal = document.querySelector("#leftTotal");
const budgetStatus = document.querySelector("#budgetStatus");
const warningBanner = document.querySelector("#warningBanner");
const chartLabel = document.querySelector("#chartLabel");
const barChart = document.querySelector("#barChart");
const purchaseList = document.querySelector("#purchaseList");
const addPurchaseButton = document.querySelector("#addPurchaseButton");
const receiptUpload = document.querySelector("#receiptUpload");
const uploadText = document.querySelector("#uploadText");
const imagePreview = document.querySelector("#imagePreview");
const resetButton = document.querySelector("#resetButton");

let allowance = 100;
let purchases = [
  { name: "Robux", amount: 20, category: "Games" },
  { name: "Accessories and cosmetics", amount: 15, category: "Games" },
  { name: "Shampoo and body wash", amount: 18, category: "Supplies" },
  { name: "Birthday cake savings", amount: 25, category: "Needs" }
];

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

function formatMoney(value) {
  return moneyFormatter.format(Math.max(0, value));
}

function getTotalSpent() {
  return purchases.reduce((sum, purchase) => sum + Number(purchase.amount || 0), 0);
}

function groupByCategory() {
  return purchases.reduce((groups, purchase) => {
    const category = purchase.category || "Other";
    groups[category] = (groups[category] || 0) + Number(purchase.amount || 0);
    return groups;
  }, {});
}

function updateSummary() {
  const spent = getTotalSpent();
  const left = allowance - spent;
  const percentUsed = allowance > 0 ? Math.round((spent / allowance) * 100) : 0;

  spentTotal.textContent = formatMoney(spent);
  leftTotal.textContent = left >= 0 ? formatMoney(left) : `-${formatMoney(Math.abs(left))}`;
  chartLabel.textContent = `${formatMoney(spent)} of ${formatMoney(allowance)} used`;

  warningBanner.className = "warning-banner";

  if (allowance <= 0) {
    budgetStatus.textContent = "Set budget";
    warningBanner.textContent = "Add a monthly allowance so BOBUX can check your spending.";
  } else if (left < 0) {
    budgetStatus.textContent = "Over budget";
    warningBanner.classList.add("danger");
    warningBanner.textContent = `You are ${formatMoney(Math.abs(left))} over your allowance. Pause extra Robux buys for now.`;
  } else if (percentUsed >= 80) {
    budgetStatus.textContent = "Careful";
    warningBanner.classList.add("warning");
    warningBanner.textContent = `You have used ${percentUsed}% of your allowance. Save ${formatMoney(left)} for supplies and other needs.`;
  } else {
    budgetStatus.textContent = "On track";
    warningBanner.textContent = `Nice, you still have ${formatMoney(left)} left this month.`;
  }
}

function renderChart() {
  const groups = groupByCategory();
  const biggestAmount = Math.max(...Object.values(groups), allowance, 1);

  barChart.innerHTML = "";

  Object.entries(groups).forEach(([category, amount]) => {
    const row = document.createElement("div");
    row.className = "bar-row";

    const info = document.createElement("div");
    info.className = "bar-info";

    const categoryText = document.createElement("span");
    categoryText.textContent = category;

    const amountText = document.createElement("span");
    amountText.textContent = formatMoney(amount);

    info.append(categoryText, amountText);

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${Math.min(100, (amount / biggestAmount) * 100)}%`;

    track.appendChild(fill);
    row.append(info, track);
    barChart.appendChild(row);
  });
}

function createPurchaseField(labelText, inputId, value, type = "text") {
  const wrapper = document.createElement("div");
  const label = document.createElement("label");
  const input = document.createElement("input");

  label.setAttribute("for", inputId);
  label.textContent = labelText;
  input.id = inputId;
  input.type = type;
  input.value = value;

  if (type === "number") {
    input.min = "0";
    input.step = "1";
  }

  wrapper.append(label, input);
  return { wrapper, input };
}

function renderPurchases() {
  purchaseList.innerHTML = "";

  purchases.forEach((purchase, index) => {
    const row = document.createElement("div");
    row.className = "purchase-row";
    const nameField = createPurchaseField("Item", `purchase-name-${index}`, purchase.name);
    const amountField = createPurchaseField("Cost", `purchase-amount-${index}`, purchase.amount, "number");
    const categoryField = createPurchaseField("Category", `purchase-category-${index}`, purchase.category);
    const removeButton = document.createElement("button");

    removeButton.className = "remove-button";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${purchase.name}`);

    nameField.input.addEventListener("input", () => {
      purchases[index].name = nameField.input.value;
      removeButton.setAttribute("aria-label", `Remove ${purchases[index].name}`);
      renderAll();
    });

    amountField.input.addEventListener("input", () => {
      purchases[index].amount = Number(amountField.input.value);
      renderAll();
    });

    categoryField.input.addEventListener("input", () => {
      purchases[index].category = categoryField.input.value;
      renderAll();
    });

    removeButton.addEventListener("click", () => {
      purchases.splice(index, 1);
      renderPurchases();
      renderAll();
    });

    row.append(nameField.wrapper, amountField.wrapper, categoryField.wrapper, removeButton);
    purchaseList.appendChild(row);
  });
}

function renderAll() {
  updateSummary();
  renderChart();
}

signinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = new FormData(signinForm).get("username").trim();

  if (!username) {
    return;
  }

  displayName.textContent = username;
  signinScreen.classList.add("is-hidden");
  dashboard.classList.remove("is-hidden");
  renderPurchases();
  renderAll();
});

allowanceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  allowance = Number(allowanceInput.value || 0);
  renderAll();
});

allowanceInput.addEventListener("input", () => {
  allowance = Number(allowanceInput.value || 0);
  renderAll();
});

addPurchaseButton.addEventListener("click", () => {
  purchases.push({ name: "New purchase", amount: 0, category: "Other" });
  renderPurchases();
  renderAll();
});

receiptUpload.addEventListener("change", () => {
  const file = receiptUpload.files[0];

  if (!file) {
    return;
  }

  uploadText.textContent = file.name;

  const image = document.createElement("img");
  image.alt = "Uploaded purchase screenshot preview";
  image.src = URL.createObjectURL(file);
  image.onload = () => URL.revokeObjectURL(image.src);

  imagePreview.innerHTML = "";
  imagePreview.appendChild(image);
});

resetButton.addEventListener("click", () => {
  signinForm.reset();
  receiptUpload.value = "";
  uploadText.textContent = "Choose purchase screenshot";
  imagePreview.innerHTML = "<span>No screenshot uploaded yet.</span>";
  dashboard.classList.add("is-hidden");
  signinScreen.classList.remove("is-hidden");
});

renderPurchases();
renderAll();
