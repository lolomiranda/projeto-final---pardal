(() => {
  const MOVIES_KEY = "cineRosa.movies.v2";
  const INVENTORY_KEY = "cineRosa.inventory.v1";
  const SALES_KEY = "cineRosa.sales.v1";
  const PRICE_KEY = "cineRosa.ticketPrice.v1";
  const DEFAULT_PRICE = 32;
  const defaultMovies = [
    {
      id: "movie-backrooms",
      image: "img/backrooms.jpg",
      title: "Backrooms: Um Não-Lugar",
      posterTitle: "BACKROOMS",
      genre: "Terror",
      duration: 110,
      audio: "Legendado",
      description: "Uma passagem estranha leva a um labirinto sem fim de salas amarelas, onde nada é o que parece.",
      rating: "16",
      times: ["16:10", "18:50", "21:30"],
      posterStyle: "poster-last-light",
      posterIcon: "",
      active: true
    },
    {
      id: "movie-spider-man",
      image: "img/homem-aranha.webp",
      title: "Homem-Aranha: Um Novo Dia",
      posterTitle: "HOMEM-\nARANHA",
      genre: "Ação",
      duration: 145,
      audio: "Dublado",
      description: "Peter Parker recomeça sozinho em uma Nova York que não se lembra dele, enquanto surge uma nova ameaça.",
      rating: "12",
      times: ["14:00", "17:15", "20:30"],
      posterStyle: "poster-good-mess",
      posterIcon: "✳",
      active: true
    },
    {
      id: "movie-doomsday",
      image: "img/vingadores.jpg",
      title: "Vingadores: Doutor Destino",
      posterTitle: "VINGADORES\nDOUTOR DESTINO",
      genre: "Ação",
      duration: 150,
      audio: "Dublado",
      description: "Heróis de diferentes mundos precisam se unir para enfrentar o Doutor Destino.",
      rating: "12",
      times: ["13:30", "17:00", "20:45"],
      posterStyle: "poster-forest",
      posterIcon: "✦",
      premiere: "17/12",
      active: true
    },
    {
      id: "movie-toy-story-5",
      image: "img/toy-story-5.webp",
      title: "Toy Story 5",
      posterTitle: "TOY STORY\n5",
      genre: "Animação",
      duration: 102,
      audio: "Dublado",
      description: "Woody, Buzz e Jessie encaram um novo desafio quando a tecnologia passa a disputar a atenção das crianças.",
      rating: "6",
      times: ["13:10", "15:30", "17:50"],
      posterStyle: "poster-ocean",
      posterIcon: "★",
      active: true
    },
    {
      id: "movie-mario-galaxy",
      image: "img/mario-galaxy.jpg",
      title: "Super Mario Galaxy: O Filme",
      posterTitle: "SUPER MARIO\nGALAXY",
      genre: "Animação",
      duration: 98,
      audio: "Dublado",
      description: "Mario e Luigi partem para o espaço em uma nova aventura pela galáxia.",
      rating: "6",
      times: ["12:40", "14:50", "19:10"],
      posterStyle: "poster-starlight",
      posterIcon: "✪",
      active: true
    }
  ];

  const defaultInventory = [
    { id: "stock-chocolate", name: "Chocolate", category: "Doces", quantity: 42, minimum: 12 },
    { id: "stock-candy", name: "Bala sortida", category: "Doces", quantity: 7, minimum: 10 },
    { id: "stock-collector-bucket", name: "Balde colecionável", category: "Baldes", quantity: 8, minimum: 5 },
    { id: "stock-classic-bucket", name: "Balde clássico", category: "Baldes", quantity: 23, minimum: 8 },
    { id: "stock-soda", name: "Refrigerante 500 ml", category: "Bebidas", quantity: 31, minimum: 10 },
    { id: "stock-popcorn", name: "Pipoca média", category: "Pipoca", quantity: 19, minimum: 6 }
  ];

  const demoCash = Object.freeze({
    ticketsSold: 84,
    ticketRevenue: 2688,
    concessionOrders: 37,
    concessionRevenue: 1234.5
  });

  function isMovie(value) {
    return value !== null
      && typeof value === "object"
      && typeof value.id === "string"
      && typeof value.title === "string"
      && typeof value.posterTitle === "string"
      && typeof value.genre === "string"
      && Number.isInteger(value.duration)
      && typeof value.audio === "string"
      && typeof value.description === "string"
      && typeof value.rating === "string"
      && Array.isArray(value.times)
      && value.times.every((time) => typeof time === "string")
      && typeof value.posterStyle === "string"
      && typeof value.posterIcon === "string"
      && typeof value.active === "boolean"
      && (value.image === undefined || typeof value.image === "string")
      && (value.premiere === undefined || typeof value.premiere === "string");
  }

  function isInventoryItem(value) {
    return value !== null
      && typeof value === "object"
      && typeof value.id === "string"
      && typeof value.name === "string"
      && typeof value.category === "string"
      && Number.isInteger(value.quantity)
      && value.quantity >= 0
      && Number.isInteger(value.minimum)
      && value.minimum >= 0;
  }

  function loadList(key, defaults, isValid, label) {
    const stored = localStorage.getItem(key);
    if (stored === null) {
      const initial = defaults.map((item) => ({ ...item }));
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }

    let parsed;
    try {
      parsed = JSON.parse(stored);
    } catch (error) {
      throw new Error(`Os dados de ${label} estão inválidos no navegador.`);
    }

    if (!Array.isArray(parsed) || !parsed.every(isValid)) {
      throw new Error(`Os dados de ${label} têm um formato inválido.`);
    }
    return parsed;
  }

  function saveList(key, items, isValid, label) {
    if (!Array.isArray(items) || !items.every(isValid)) {
      throw new Error(`Não foi possível salvar: confira os dados de ${label}.`);
    }
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch (error) {
      throw new Error("Não há espaço no navegador para salvar. Use uma imagem menor ou exclua outras.");
    }
  }

  // Leva para a nova lista os filmes que foram cadastrados na versão anterior.
  function migrateMovies() {
    const old = localStorage.getItem("cineRosa.movies.v1");
    if (old === null || localStorage.getItem(MOVIES_KEY) !== null) {
      return;
    }
    const sampleIds = ["movie-starlight", "movie-last-light", "movie-good-mess"];
    const added = loadList("cineRosa.movies.v1", [], isMovie, "filmes").filter((movie) => !sampleIds.includes(movie.id));
    saveList(MOVIES_KEY, [...defaultMovies, ...added], isMovie, "filmes");
  }

  function isSale(value) {
    return value !== null
      && typeof value === "object"
      && Number.isInteger(value.quantity)
      && value.quantity > 0
      && Number.isFinite(value.total);
  }

  const getSales = () => loadList(SALES_KEY, [], isSale, "vendas");

  function getTicketPrice() {
    const price = Number(localStorage.getItem(PRICE_KEY));
    return Number.isFinite(price) && price > 0 ? price : DEFAULT_PRICE;
  }

  function saveTicketPrice(price) {
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error("Informe um preço maior que zero.");
    }
    localStorage.setItem(PRICE_KEY, String(price));
  }

  function getCash() {
    return getSales().reduce((cash, sale) => ({
      ...cash,
      ticketsSold: cash.ticketsSold + sale.quantity,
      ticketRevenue: cash.ticketRevenue + sale.total
    }), { ...demoCash });
  }

  // Coloca os pôsteres, uma única vez, em listas salvas antes de eles existirem.
  function addDefaultPosters() {
    const flag = "cineRosa.posters.v1";
    if (localStorage.getItem(flag) !== null) {
      return;
    }
    if (localStorage.getItem(MOVIES_KEY) !== null) {
      const movies = loadList(MOVIES_KEY, defaultMovies, isMovie, "filmes").map((movie) => {
        const sample = defaultMovies.find((item) => item.id === movie.id);
        return sample && !movie.image ? { ...movie, image: sample.image } : movie;
      });
      saveList(MOVIES_KEY, movies, isMovie, "filmes");
    }
    localStorage.setItem(flag, "ok");
  }

  window.CineRosaData = Object.freeze({
    getMovies: () => {
      migrateMovies();
      addDefaultPosters();
      return loadList(MOVIES_KEY, defaultMovies, isMovie, "filmes");
    },
    saveMovies: (movies) => saveList(MOVIES_KEY, movies, isMovie, "filmes"),
    getInventory: () => loadList(INVENTORY_KEY, defaultInventory, isInventoryItem, "estoque"),
    saveInventory: (items) => saveList(INVENTORY_KEY, items, isInventoryItem, "estoque"),
    getCash,
    addSale: (sale) => saveList(SALES_KEY, [...getSales(), sale], isSale, "vendas"),
    getTicketPrice,
    saveTicketPrice,
    reset: () => ["cineRosa.posters.v1", "cineRosa.movies.v1", MOVIES_KEY, INVENTORY_KEY, SALES_KEY, PRICE_KEY].forEach((key) => localStorage.removeItem(key))
  });
})();
