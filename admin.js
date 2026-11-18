const adminMessage = document.querySelector("#admin-message");
const moviesList = document.querySelector("#managed-movies");
const inventoryList = document.querySelector("#inventory-list");
const addMovieForm = document.querySelector("#add-movie-form");
const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

let movies = [];
let inventory = [];

function showMessage(message, type) {
  adminMessage.textContent = message;
  adminMessage.className = `page-message ${type}`;
  adminMessage.hidden = false;
}

function updateOverview() {
  const activeMovies = movies.filter((movie) => movie.active).length;
  const lowStock = inventory.filter((item) => item.quantity <= item.minimum).length;
  const cash = CineRosaData.getDemoCash();

  document.querySelector("#active-movie-count").textContent = String(activeMovies);
  document.querySelector("#low-stock-count").textContent = String(lowStock);
  document.querySelector("#ticket-revenue-summary").textContent = currency.format(cash.ticketRevenue);
  document.querySelector("#concession-revenue-summary").textContent = currency.format(cash.concessionRevenue);
  document.querySelector("#movie-total").textContent = `${movies.length} ${movies.length === 1 ? "cadastrado" : "cadastrados"}`;
  document.querySelector("#inventory-total").textContent = `${inventory.length} ${inventory.length === 1 ? "item" : "itens"}`;

  document.querySelector("#ticket-revenue").textContent = currency.format(cash.ticketRevenue);
  document.querySelector("#tickets-sold").textContent = String(cash.ticketsSold);
  document.querySelector("#concession-revenue").textContent = currency.format(cash.concessionRevenue);
  document.querySelector("#concession-orders").textContent = String(cash.concessionOrders);
  document.querySelector("#total-revenue").textContent = currency.format(cash.ticketRevenue + cash.concessionRevenue);
}

function addTextElement(parent, tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.textContent = text;
  parent.append(element);
  return element;
}

function renderMovies() {
  moviesList.replaceChildren();

  if (movies.length === 0) {
    addTextElement(moviesList, "li", "empty-state", "Nenhum filme cadastrado.");
    return;
  }

  movies.forEach((movie) => {
    const item = document.createElement("li");
    item.className = "managed-movie";

    const details = document.createElement("div");
    details.className = "managed-movie-details";
    addTextElement(details, "strong", "", movie.title);
    addTextElement(details, "span", "", `${movie.genre} · ${movie.duration} min · ${movie.audio}`);

    const controls = document.createElement("div");
    controls.className = "managed-movie-controls";
    const status = addTextElement(controls, "span", `status-pill ${movie.active ? "status-active" : "status-inactive"}`, movie.active ? "Em cartaz" : "Fora de cartaz");
    status.setAttribute("aria-label", movie.active ? "Status: em cartaz" : "Status: fora de cartaz");

    const button = addTextElement(controls, "button", `secondary-button ${movie.active ? "remove-button" : ""}`, movie.active ? "Retirar" : "Recolocar");
    button.type = "button";
    button.dataset.movieId = movie.id;
    button.dataset.action = movie.active ? "remove" : "restore";

    item.append(details, controls);
    moviesList.append(item);
  });
}

function renderInventory() {
  inventoryList.replaceChildren();

  if (inventory.length === 0) {
    addTextElement(inventoryList, "li", "empty-state", "Nenhum produto cadastrado.");
    return;
  }

  inventory.forEach((item) => {
    const row = document.createElement("li");
    row.className = "inventory-row";

    const name = document.createElement("div");
    name.className = "inventory-name";
    addTextElement(name, "strong", "", item.name);
    const statusText = item.quantity <= item.minimum ? "Estoque baixo" : "Estoque normal";
    addTextElement(name, "small", item.quantity <= item.minimum ? "low-stock-label" : "normal-stock-label", statusText);

    const category = document.createElement("span");
    category.className = "inventory-category";
    category.textContent = item.category;

    const quantity = document.createElement("div");
    quantity.className = "stock-control";
    const decrease = addTextElement(quantity, "button", "stock-button", "−");
    decrease.type = "button";
    decrease.setAttribute("aria-label", `Diminuir estoque de ${item.name}`);
    decrease.dataset.stockId = item.id;
    decrease.dataset.delta = "-1";
    addTextElement(quantity, "strong", "stock-quantity", String(item.quantity));
    const increase = addTextElement(quantity, "button", "stock-button", "+");
    increase.type = "button";
    increase.setAttribute("aria-label", `Aumentar estoque de ${item.name}`);
    increase.dataset.stockId = item.id;
    increase.dataset.delta = "1";

    const minimum = document.createElement("span");
    minimum.className = "inventory-minimum";
    minimum.textContent = `${item.minimum} un.`;
    if (item.quantity <= item.minimum) {
      minimum.classList.add("minimum-warning");
    }
    row.append(name, category, quantity, minimum);
    inventoryList.append(row);
  });
}

function createMovieId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return `movie-${window.crypto.randomUUID()}`;
  }
  return `movie-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
}

function parseTimes(value) {
  const times = value.split(",").map((time) => time.trim());
  const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (times.length === 0 || times.some((time) => !timePattern.test(time))) {
    throw new Error("Informe os horários no formato HH:MM, separados por vírgulas.");
  }
  return [...new Set(times)];
}

addMovieForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(addMovieForm);
  const title = String(formData.get("title")).trim();
  const duplicate = movies.some((movie) => movie.title.toLocaleLowerCase("pt-BR") === title.toLocaleLowerCase("pt-BR"));
  if (duplicate) {
    showMessage("Já existe um cadastro com esse título. Recoloque o filme pela lista se ele estiver fora de cartaz.", "message-error");
    return;
  }

  let times;
  try {
    times = parseTimes(String(formData.get("times")));
  } catch (error) {
    showMessage(error.message, "message-error");
    return;
  }

  const movie = {
    id: createMovieId(),
    title,
    posterTitle: title.toLocaleUpperCase("pt-BR"),
    genre: String(formData.get("genre")).trim(),
    duration: Number(formData.get("duration")),
    audio: String(formData.get("audio")),
    description: String(formData.get("description")).trim(),
    rating: String(formData.get("rating")),
    times,
    posterStyle: "poster-custom",
    posterIcon: "✦",
    active: true
  };

  const updatedMovies = [...movies, movie];
  try {
    CineRosaData.saveMovies(updatedMovies);
  } catch (error) {
    showMessage(error.message, "message-error");
    return;
  }

  movies = updatedMovies;
  renderMovies();
  updateOverview();
  addMovieForm.reset();
  showMessage(`${title} foi adicionado à programação.`, "message-success");
});

moviesList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-movie-id]");
  if (!button) {
    return;
  }

  const movie = movies.find((item) => item.id === button.dataset.movieId);
  if (!movie) {
    showMessage("O filme selecionado não foi encontrado. Atualize a página e tente novamente.", "message-error");
    return;
  }

  const updatedMovies = movies.map((item) => item.id === movie.id
    ? { ...item, active: button.dataset.action === "restore" }
    : item);
  try {
    CineRosaData.saveMovies(updatedMovies);
  } catch (error) {
    showMessage(error.message, "message-error");
    return;
  }

  movies = updatedMovies;
  renderMovies();
  updateOverview();
  showMessage(button.dataset.action === "remove"
    ? `${movie.title} foi retirado do catálogo público.`
    : `${movie.title} voltou ao catálogo público.`, "message-success");
});

inventoryList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-stock-id]");
  if (!button) {
    return;
  }

  const item = inventory.find((product) => product.id === button.dataset.stockId);
  if (!item) {
    showMessage("O produto selecionado não foi encontrado. Atualize a página e tente novamente.", "message-error");
    return;
  }

  const nextQuantity = item.quantity + Number(button.dataset.delta);
  if (nextQuantity < 0) {
    showMessage("O estoque não pode ficar abaixo de zero.", "message-error");
    return;
  }

  const updatedInventory = inventory.map((product) => product.id === item.id
    ? { ...product, quantity: nextQuantity }
    : product);
  try {
    CineRosaData.saveInventory(updatedInventory);
  } catch (error) {
    showMessage(error.message, "message-error");
    return;
  }

  inventory = updatedInventory;
  renderInventory();
  updateOverview();
  showMessage(`Estoque de ${item.name} atualizado para ${nextQuantity} unidade(s).`, "message-success");
});

try {
  movies = CineRosaData.getMovies();
  inventory = CineRosaData.getInventory();
  renderMovies();
  renderInventory();
  updateOverview();
} catch (error) {
  showMessage(`Não foi possível carregar o painel: ${error.message}`, "message-error");
}
