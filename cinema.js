const movieGrid = document.querySelector("#movie-grid");
const dialog = document.querySelector("#checkout-dialog");
const checkoutForm = document.querySelector("#checkout-form");
const confirmation = document.querySelector("#order-confirmation");
const quantitySelect = document.querySelector("#ticket-quantity");
const totalElement = document.querySelector("#order-total");
const selectedSession = document.querySelector("#selected-session");
const confirmationDetails = document.querySelector("#confirmation-details");
const ticketPrice = 32;
const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours > 0 ? `${hours}h ${remainingMinutes}min` : `${remainingMinutes}min`;
}

function renderMovie(movie) {
  const article = createElement("article", "movie-card");
  const posterThemes = ["poster-starlight", "poster-last-light", "poster-good-mess", "poster-custom"];
  const posterStyle = posterThemes.includes(movie.posterStyle) ? movie.posterStyle : "poster-custom";
  const poster = createElement("div", `movie-poster ${posterStyle}`);
  poster.setAttribute("aria-hidden", "true");
  poster.append(
    createElement("span", "poster-label", movie.genre.toLocaleUpperCase("pt-BR")),
    createElement("span", "poster-art", movie.posterIcon),
    createElement("span", "poster-title", movie.posterTitle),
    createElement("span", "poster-foot", "CINE ROSA · FILME")
  );

  const info = createElement("div", "movie-info");
  const titleLine = createElement("div", "movie-title-line");
  titleLine.append(
    createElement("h3", "", movie.title),
    createElement("span", `age-rating${movie.rating === "L" ? " age-rating-free" : ""}`, movie.rating)
  );
  info.append(
    titleLine,
    createElement("p", "movie-meta", `${movie.genre} · ${formatDuration(movie.duration)} · ${movie.audio}`),
    createElement("p", "movie-description", movie.description)
  );

  const showtimes = createElement("div", "showtimes");
  showtimes.append(createElement("h4", "", "Sessões de hoje"));
  const timeList = createElement("div", "time-list");
  movie.times.forEach((time) => {
    const button = createElement("button", "session-button", time);
    button.type = "button";
    button.dataset.movie = movie.title;
    button.dataset.session = time;
    timeList.append(button);
  });
  showtimes.append(timeList);
  info.append(showtimes);
  article.append(poster, info);
  return article;
}

function renderMovies() {
  movieGrid.replaceChildren();
  const activeMovies = CineRosaData.getMovies().filter((movie) => movie.active);

  if (activeMovies.length === 0) {
    const emptyState = createElement("p", "empty-movies", "No momento, não há filmes em cartaz. Volte em breve para conferir a programação.");
    emptyState.setAttribute("role", "status");
    movieGrid.append(emptyState);
    return;
  }

  activeMovies.forEach((movie) => movieGrid.append(renderMovie(movie)));
}

function updateTotal() {
  totalElement.textContent = currency.format(Number(quantitySelect.value) * ticketPrice);
}

function closeDialog() {
  if (dialog.open) {
    dialog.close();
  }
}

try {
  renderMovies();
} catch (error) {
  const errorMessage = createElement("p", "empty-movies", `Não foi possível carregar a programação: ${error.message}`);
  errorMessage.setAttribute("role", "alert");
  movieGrid.replaceChildren(errorMessage);
}

movieGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".session-button");
  if (!button || !movieGrid.contains(button)) {
    return;
  }

  checkoutForm.reset();
  checkoutForm.hidden = false;
  confirmation.hidden = true;
  selectedSession.textContent = `${button.dataset.movie} · Hoje às ${button.dataset.session}`;
  updateTotal();
  dialog.showModal();
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", closeDialog);
});

quantitySelect.addEventListener("change", updateTotal);

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(checkoutForm);
  const quantity = Number(formData.get("quantity"));
  const total = currency.format(quantity * ticketPrice);
  confirmationDetails.textContent = `${quantity} ${quantity === 1 ? "ingresso" : "ingressos"} para ${selectedSession.textContent}. Total demonstrativo: ${total}.`;
  checkoutForm.hidden = true;
  confirmation.hidden = false;
});
