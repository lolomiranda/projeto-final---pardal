const adminMessage = document.querySelector("#admin-message");
const moviesList = document.querySelector("#managed-movies");
const inventoryList = document.querySelector("#inventory-list");
const addMovieForm = document.querySelector("#add-movie-form");
const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

let movies = [];
let editingId = null;
let inventory = [];

function showMessage(message, type) {
  adminMessage.textContent = message;
  adminMessage.className = `page-message ${type}`;
  adminMessage.hidden = false;
}

function updateOverview() {
  const activeMovies = movies.filter((movie) => movie.active).length;
  const lowStock = inventory.filter((item) => item.quantity <= item.minimum).length;
  const cash = CineRosaData.getCash();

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

    const thumb = document.createElement(movie.image ? "img" : "span");
    thumb.className = "movie-thumb";
    if (movie.image) {
      thumb.src = movie.image;
      thumb.alt = "";
    } else {
      thumb.textContent = movie.posterIcon;
    }
    item.append(thumb);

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

    [["edit", "Editar", ""], ["delete", "Excluir", "delete-button"]].forEach(([action, label, extra]) => {
      const actionButton = addTextElement(controls, "button", `secondary-button ${extra}`, label);
      actionButton.type = "button";
      actionButton.dataset.movieId = movie.id;
      actionButton.dataset.action = action;
      actionButton.setAttribute("aria-label", `${label} ${movie.title}`);
    });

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

function resetMovieForm() {
  editingId = null;
  addMovieForm.reset();
  document.querySelector("#movie-form-title").textContent = "Adicionar filme";
  document.querySelector("#movie-submit").textContent = "Adicionar à programação";
  document.querySelector("#cancel-edit").hidden = true;
  document.querySelector("#remove-image-field").hidden = true;
}

function startEdit(movie) {
  resetMovieForm();
  editingId = movie.id;
  const fields = addMovieForm.elements;
  ["title", "genre", "duration", "audio", "rating", "description"].forEach((name) => {
    fields[name].value = movie[name];
  });
  fields.times.value = movie.times.join(", ");
  fields.poster.value = movie.posterStyle;
  document.querySelector("#movie-form-title").textContent = "Editar filme";
  document.querySelector("#movie-submit").textContent = "Salvar alterações";
  document.querySelector("#cancel-edit").hidden = false;
  document.querySelector("#remove-image-field").hidden = !movie.image;
  addMovieForm.scrollIntoView({ block: "start" });
  fields.title.focus({ preventScroll: true });
}

document.querySelector("#cancel-edit").addEventListener("click", resetMovieForm);

// Reduz a imagem antes de salvar, porque o espaço do navegador é limitado.
async function readImage(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch (error) {
    throw new Error("Não foi possível ler o arquivo. Escolha uma imagem JPG, PNG ou WEBP.");
  }
  const scale = Math.min(1, 600 / bitmap.width, 900 / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

addMovieForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(addMovieForm);
  const title = String(formData.get("title")).trim();
  const duplicate = movies.some((movie) => movie.id !== editingId && movie.title.toLocaleLowerCase("pt-BR") === title.toLocaleLowerCase("pt-BR"));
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

  const original = movies.find((item) => item.id === editingId);
  let image = original && !formData.has("removeImage") ? original.image : undefined;
  const imageFile = formData.get("imageFile");
  const imageUrl = String(formData.get("imageUrl")).trim();
  if (imageFile && imageFile.size > 0) {
    try {
      image = await readImage(imageFile);
    } catch (error) {
      showMessage(error.message, "message-error");
      return;
    }
  } else if (imageUrl) {
    if (!/^https?:\/\//i.test(imageUrl)) {
      showMessage("O endereço da imagem precisa começar com http:// ou https://.", "message-error");
      return;
    }
    image = imageUrl;
  }
  const posterStyle = String(formData.get("poster"));
  const movie = {
    id: original ? original.id : createMovieId(),
    title,
    posterTitle: title.toLocaleUpperCase("pt-BR"),
    genre: String(formData.get("genre")).trim(),
    duration: Number(formData.get("duration")),
    audio: String(formData.get("audio")),
    description: String(formData.get("description")).trim(),
    rating: String(formData.get("rating")),
    times,
    posterStyle,
    posterIcon: original ? original.posterIcon : "✦",
    active: original ? original.active : true,
    image,
    premiere: original ? original.premiere : undefined
  };

  const updatedMovies = original
    ? movies.map((item) => item.id === original.id ? movie : item)
    : [...movies, movie];
  try {
    CineRosaData.saveMovies(updatedMovies);
  } catch (error) {
    showMessage(error.message, "message-error");
    return;
  }

  movies = updatedMovies;
  renderMovies();
  updateOverview();
  resetMovieForm();
  showMessage(original ? `${title} foi atualizado.` : `${title} foi adicionado à programação.`, "message-success");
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

  if (button.dataset.action === "edit") {
    startEdit(movie);
    return;
  }

  const deleting = button.dataset.action === "delete";
  if (deleting && !confirm(`Excluir "${movie.title}" definitivamente?`)) {
    return;
  }

  const updatedMovies = deleting ? movies.filter((item) => item.id !== movie.id) : movies.map((item) => item.id === movie.id
    ? { ...item, active: button.dataset.action === "restore" }
    : item);
  try {
    CineRosaData.saveMovies(updatedMovies);
  } catch (error) {
    showMessage(error.message, "message-error");
    return;
  }

  movies = updatedMovies;
  if (deleting && editingId === movie.id) {
    resetMovieForm();
  }
  renderMovies();
  updateOverview();
  if (deleting) {
    showMessage(`${movie.title} foi excluído.`, "message-success");
    return;
  }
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

const sessionUser = CineRosaAuth.currentUser();
if (sessionUser) {
  document.querySelector("#session-info").textContent = `Conectado como ${sessionUser.name} (${sessionUser.roleLabel}).`;
}

document.querySelector("#logout-button").addEventListener("click", () => {
  CineRosaAuth.logout();
  location.href = "login.html";
});

document.querySelectorAll("[data-permission]").forEach((element) => {
  if (!CineRosaAuth.can(element.dataset.permission)) {
    element.remove();
  }
});

const userList = document.querySelector("#user-list");
if (userList) {
  CineRosaAuth.listUsers().forEach((account) => {
    const item = document.createElement("li");
    item.className = "managed-movie";
    const details = document.createElement("div");
    details.className = "managed-movie-details";
    addTextElement(details, "strong", "", account.name);
    addTextElement(details, "span", "", account.email);
    item.append(details);
    addTextElement(item, "span", "status-pill status-active", account.roleLabel);
    userList.append(item);
  });
}

const settingsForm = document.querySelector("#settings-form");
if (settingsForm) {
  settingsForm.elements.price.value = CineRosaData.getTicketPrice();
  settingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      CineRosaData.saveTicketPrice(Number(settingsForm.elements.price.value));
    } catch (error) {
      showMessage(error.message, "message-error");
      return;
    }
    showMessage("Preço do ingresso atualizado.", "message-success");
  });
  document.querySelector("#reset-button").addEventListener("click", () => {
    if (confirm("Apagar as alterações e restaurar os dados de exemplo?")) {
      CineRosaData.reset();
      location.reload();
    }
  });
}

try {
  movies = CineRosaData.getMovies();
  inventory = CineRosaData.getInventory();
  renderMovies();
  renderInventory();
  updateOverview();
} catch (error) {
  showMessage(`Não foi possível carregar o painel: ${error.message}`, "message-error");
}

// Cada aba do menu abre sua própria tela.
function showScreen() {
  const screens = [...document.querySelectorAll("[data-screen]")];
  const requested = location.hash.slice(1);
  const current = screens.some((element) => element.dataset.screen === requested) ? requested : "painel";

  screens.forEach((element) => {
    element.hidden = element.dataset.screen !== current;
  });
  document.querySelectorAll(".admin-nav a").forEach((link) => {
    if (link.hash === `#${current}`) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("hashchange", () => {
  adminMessage.hidden = true;
  showScreen();
});
window.addEventListener("load", () => window.scrollTo({ top: 0, behavior: "instant" }));
showScreen();
