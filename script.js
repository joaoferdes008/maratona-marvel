
const movies = [
    {
        title: "X-Men",
        year: "2000",
        page: "X-Men (film)"
    },
    {
        title: "X2: X-Men United",
        year: "2003",
        page: "X2 (film)"
    },
    {
        title: "Capitão América: O Primeiro Vingador",
        year: "2011",
        page: "Captain America: The First Avenger"
    },
    {
        title: "Os Vingadores",
        year: "2012",
        page: "The Avengers (2012 film)"
    },
    {
        title: "Vingadores: Guerra Infinita",
        year: "2018",
        page: "Avengers: Infinity War"
    },
    {
        title: "Vingadores: Ultimato",
        year: "2019",
        page: "Avengers: Endgame"
    },
    {
        title: "Loki — Temporada 1",
        year: "2021",
        page: "Loki (season 1)"
    },
    {
        title: "Loki — Temporada 2",
        year: "2023",
        page: "Loki (season 2)"
    },
    {
        title: "Shang-Chi e a Lenda dos Dez Anéis",
        year: "2021",
        page: "Shang-Chi and the Legend of the Ten Rings"
    },
    {
        title: "Homem-Aranha: Sem Volta Para Casa",
        year: "2021",
        page: "Spider-Man: No Way Home"
    },
    {
        title: "Doutor Estranho no Multiverso da Loucura",
        year: "2022",
        page: "Doctor Strange in the Multiverse of Madness"
    },
    {
        title: "Pantera Negra: Wakanda Para Sempre",
        year: "2022",
        page: "Black Panther: Wakanda Forever"
    },
    {
        title: "Deadpool & Wolverine",
        year: "2024",
        page: "Deadpool & Wolverine"
    },
    {
        title: "Capitão América: Admirável Mundo Novo",
        year: "2025",
        page: "Captain America: Brave New World"
    },
    {
        title: "Thunderbolts*",
        year: "2025",
        page: "Thunderbolts (film)"
    },
    {
        title: "Quarteto Fantástico: Primeiros Passos",
        year: "2025",
        page: "The Fantastic Four: First Steps"
    }
];

const STORAGE_KEY = "minha-maratona-marvel-v2";

const movieList = document.getElementById("movieList");
const count = document.getElementById("count");
const fill = document.getElementById("fill");
const percent = document.getElementById("percent");
const remaining = document.getElementById("remaining");

const markAllButton = document.getElementById("markAll");
const resetButton = document.getElementById("reset");

const filterButtons = document.querySelectorAll(".filter");

let currentFilter = "all";
let watched = [];
const posterCache = new Map();

// CARREGAR PROGRESSO

function loadProgress() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (Array.isArray(saved)) {
            watched = saved.filter(index =>
                Number.isInteger(index) &&
                index >= 0 &&
                index < movies.length
            );
        }
    } catch (error) {
        console.error("Erro ao carregar progresso:", error);
        watched = [];
    }
}

// SALVAR PROGRESSO

function saveProgress() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(watched)
        );
    } catch (error) {
        console.error("Não foi possível salvar:", error);
    }
}

// BUSCAR PÔSTER

async function getPoster(page) {

    if (posterCache.has(page)) {
        return posterCache.get(page);
    }

    const url =
        "https://en.wikipedia.org/api/rest_v1/page/summary/" +
        encodeURIComponent(page);

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Pôster indisponível");
        }

        const data = await response.json();

        const image =
            data.originalimage?.source ||
            data.thumbnail?.source ||
            "";

        posterCache.set(page, image);

        return image;

    } catch (error) {
        console.warn("Erro ao buscar pôster:", page);

        posterCache.set(page, "");

        return "";
    }
}

// ATUALIZAR PROGRESSO

function updateProgress() {

    const total = movies.length;
    const completed = watched.length;

    const percentage = Math.round(
        (completed / total) * 100
    );

    count.textContent = `${completed}/${total}`;

    fill.style.width = `${percentage}%`;

    percent.textContent = `${percentage}% concluído`;

    remaining.textContent =
        `${total - completed} itens restantes`;
}

// CRIAR CARTÃO

function createMovieCard(movie, index) {

    const isWatched = watched.includes(index);

    const card = document.createElement("article");

    card.className =
        "movie-card" + (isWatched ? " watched" : "");

    // Área do pôster

    const posterContainer = document.createElement("div");
    posterContainer.className = "poster-container";

    const fallback = document.createElement("div");
    fallback.className = "poster-fallback";
    fallback.textContent = movie.title;

    const poster = document.createElement("img");
    poster.className = "poster";
    poster.alt = `Pôster de ${movie.title}`;
    poster.loading = "lazy";

    posterContainer.appendChild(fallback);
    posterContainer.appendChild(poster);

    // Informações

    const info = document.createElement("div");
    info.className = "movie-info";

    const number = document.createElement("span");
    number.className = "movie-number";
    number.textContent =
        `FILME ${String(index + 1).padStart(2, "0")}`;

    const title = document.createElement("h3");
    title.className = "movie-title";
    title.textContent = movie.title;

    const year = document.createElement("span");
    year.className = "movie-year";
    year.textContent = movie.year;

    const status = document.createElement("span");
    status.className = "movie-status";
    status.textContent = isWatched
        ? "✓ Assistido"
        : "○ Não assistido";

    info.append(number, title, year, status);

    // Checkbox

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.className = "movie-check";
    checkbox.checked = isWatched;

    checkbox.setAttribute(
        "aria-label",
        `Marcar ${movie.title} como assistido`
    );

    checkbox.addEventListener("change", () => {

        if (checkbox.checked) {
            if (!watched.includes(index)) {
                watched.push(index);
            }
        } else {
            watched = watched.filter(
                item => item !== index
            );
        }

        saveProgress();
        renderMovies();
    });

    card.append(
        posterContainer,
        info,
        checkbox
    );

    // Carregar pôster sem bloquear a lista

    getPoster(movie.page).then(image => {

        if (!card.isConnected) return;

        if (image) {
            poster.src = image;

            poster.onload = () => {
                fallback.style.display = "none";
            };

            poster.onerror = () => {
                poster.style.display = "none";
                fallback.style.display = "flex";
            };
        } else {
            poster.style.display = "none";
        }

    });

    return card;
}

// FILTRAR E MOSTRAR FILMES

function renderMovies() {

    movieList.innerHTML = "";

    movies.forEach((movie, index) => {

        const isWatched = watched.includes(index);

        if (
            currentFilter === "watched" &&
            !isWatched
        ) {
            return;
        }

        if (
            currentFilter === "pending" &&
            isWatched
        ) {
            return;
        }

        const card = createMovieCard(movie, index);

        movieList.appendChild(card);
    });

    updateProgress();
}

// FILTROS

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderMovies();
    });

});

// MARCAR TODOS

markAllButton.addEventListener("click", () => {

    watched = movies.map((movie, index) => index);

    saveProgress();
    renderMovies();

});

// LIMPAR PROGRESSO

resetButton.addEventListener("click", () => {

    const confirmed = confirm(
        "Tem certeza que deseja apagar todo seu progresso?"
    );

    if (!confirmed) return;

    watched = [];

    saveProgress();
    renderMovies();

});

// INICIAR SITE

loadProgress();
renderMovies();
