const yearElement = document.getElementById("currentyear");
const lastModifiedElement = document.getElementById("lastModified");
const catalogContainer = document.getElementById("catalog-list");
const modelSelect = document.getElementById("model-select");
const filterButtons = document.querySelectorAll(".filter-btn");
const printForm = document.getElementById("print-form");
const requestsList = document.getElementById("requests-list");
const formFeedback = document.getElementById("form-feedback");

const menuButton = document.querySelector("#menu");
const navigation = document.querySelector(".navigation");
const header = document.querySelector("header");

const STORAGE_KEY = "3dementeRequests";

const models = [
  {
    id: "planter-geo",
    name: "Geometric Planter",
    category: "Decor",
    basePrice: 15,
    image: "./images/model-planter.webp",
    alt: "Geometric 3D printed desk planter"
  },
  {
    id: "desk-tray",
    name: "Modular Desk Tray",
    category: "Organizer",
    basePrice: 18,
    image: "./images/model-tray.webp",
    alt: "3D printed modular desk organizer tray"
  },
  {
    id: "gear-mount",
    name: "Camera Gear Mount",
    category: "Prototype",
    basePrice: 22,
    image: "./images/model-mount.webp",
    alt: "3D printed functional camera mount prototype"
  }
];

const materialSurcharge = {
  PLA: 0,
  PETG: 4,
  ABS: 7
};

if (menuButton && navigation && header) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("show");

    menuButton.textContent = isOpen ? "✕" : "☰";
    menuButton.setAttribute("aria-expanded", isOpen);

    header.classList.toggle("menu-open", isOpen);
  });
}

function updateFooterDates() {
  const today = new Date();
  if (yearElement) {
    yearElement.textContent = `${today.getFullYear()}`;
  }
  if (lastModifiedElement) {
    lastModifiedElement.textContent = `Last Modified: ${document.lastModified}`;
  }
}

function populateModelOptions(items) {
  if (!modelSelect) return;
  const optionsHtml = items
    .map((item) => `<option value="${item.id}">${item.name} ($${item.basePrice})</option>`)
    .join("");
  modelSelect.innerHTML = optionsHtml;
}

function renderCatalog(category = "all") {
  if (!catalogContainer) return;

  const filteredModels =
    category === "all"
      ? models
      : models.filter((model) => model.category === category);

  const cardsHtml = filteredModels
    .map(
      (model) => `
        <article class="model-card">
          <img src="${model.image}" alt="${model.alt}" width="320" height="200" loading="lazy">
          <h3>${model.name}</h3>
          <p>Category: ${model.category}</p>
          <p>Starting at: $${model.basePrice}</p>
        </article>
      `
    )
    .join("");

  catalogContainer.innerHTML = cardsHtml;
}

function calculateEstimate(modelId, material, quantity) {
  const selectedModel = models.find((item) => item.id === modelId);
  const base = selectedModel ? selectedModel.basePrice : 15;
  const extra = materialSurcharge[material] ?? 0;
  return (base + extra) * quantity;
}

function getSavedRequests() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveRequests(requests) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function renderSavedRequests(requests) {
  if (!requestsList) return;

  if (requests.length === 0) {
    requestsList.innerHTML = `<li>No print requests saved yet.</li>`;
    return;
  }

  requestsList.innerHTML = "";
  requests.forEach((req) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${req.customerName}</strong> — ${req.quantity}x ${req.modelName} (${req.material}) — Est. $${req.total}`;
    requestsList.appendChild(li);
  });
}

function handleFilterClick(event) {
  const button = event.currentTarget;
  const selectedCategory = button.dataset.category;

  filterButtons.forEach((btn) => btn.classList.remove("active"));
  button.classList.add("active");

  renderCatalog(selectedCategory);
}

function handleFormSubmit(event) {
  event.preventDefault();

  const customerName = document.getElementById("customer-name").value.trim();
  const modelId = modelSelect.value;
  const material = document.getElementById("material-select").value;
  const quantity = Number.parseInt(document.getElementById("quantity-input").value, 10);

  if (!customerName || Number.isNaN(quantity) || quantity < 1) {
    formFeedback.textContent = `Please enter a valid name and quantity (at least 1).`;
    return;
  }

  const modelObj = models.find((item) => item.id === modelId);
  const total = calculateEstimate(modelId, material, quantity);

  const newRequest = {
    customerName,
    modelName: modelObj ? modelObj.name : modelId,
    material,
    quantity,
    total
  };

  const updatedRequests = [...getSavedRequests(), newRequest];
  saveRequests(updatedRequests);
  renderSavedRequests(updatedRequests);

  formFeedback.textContent = `Saved request for ${customerName}: ${quantity}x ${newRequest.modelName} ($${total} estimated).`;
  printForm.reset();
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", handleFilterClick);
});

if (printForm) {
  printForm.addEventListener("submit", handleFormSubmit);
}

updateFooterDates();
populateModelOptions(models);
renderCatalog("all");
renderSavedRequests(getSavedRequests());