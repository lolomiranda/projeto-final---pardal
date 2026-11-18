(() => {
  const MOVIES_KEY = "cineRosa.movies.v1";
  const INVENTORY_KEY = "cineRosa.inventory.v1";
  const defaultMovies = [
    {
      id: "movie-starlight",
      title: "Mapa das Estrelas",
      posterTitle: "MAPA\nDAS ESTRELAS",
      genre: "Aventura",
      duration: 112,
      audio: "Dublado",
      description: "Uma jovem cartógrafa parte em uma jornada para encontrar um céu que só existe nos mapas de seu avô.",
      rating: "10",
      times: ["14:30", "17:10", "20:00"],
      posterStyle: "poster-starlight",
      posterIcon: "✳",
      active: true
    },
    {
      id: "movie-last-light",
      title: "A Última Luz",
      posterTitle: "A ÚLTIMA\nLUZ",
      genre: "Drama",
      duration: 106,
      audio: "Legendado",
      description: "De volta à cidade natal, Clara descobre que algumas despedidas também podem ser recomeços.",
      rating: "L",
      times: ["15:20", "18:00", "21:10"],
      posterStyle: "poster-last-light",
      posterIcon: "",
      active: true
    },
    {
      id: "movie-good-mess",
      title: "Que Confusão!",
      posterTitle: "QUE\nCONFUSÃO!",
      genre: "Comédia",
      duration: 94,
      audio: "Dublado",
      description: "Dois vizinhos muito diferentes tentam salvar a festa do bairro — com resultados inesperados.",
      rating: "L",
      times: ["13:40", "16:20", "19:00"],
      posterStyle: "poster-good-mess",
      posterIcon: "✿",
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
      && typeof value.active === "boolean";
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
    localStorage.setItem(key, JSON.stringify(items));
  }

  window.CineRosaData = Object.freeze({
    getMovies: () => loadList(MOVIES_KEY, defaultMovies, isMovie, "filmes"),
    saveMovies: (movies) => saveList(MOVIES_KEY, movies, isMovie, "filmes"),
    getInventory: () => loadList(INVENTORY_KEY, defaultInventory, isInventoryItem, "estoque"),
    saveInventory: (items) => saveList(INVENTORY_KEY, items, isInventoryItem, "estoque"),
    getDemoCash: () => ({ ...demoCash })
  });
})();
