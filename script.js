// ===================================================
// Trabalho Prático - Filmes em Cartaz (Partes I e II)
// ===================================================

const BEARER_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyNGI2MDRhOGRkMmRkOWY5OGIwNDdkYzRmNWRlYTMwNyIsIm5iZiI6MTc3NzU1OTUzMS41NjQ5OTk4LCJzdWIiOiI2OWYzNjdlYjZkNDY1NTZkOGViNzIxN2YiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.7npxWyEU6UXnx4APUvFFLrAUtpMmatya1bbelWCNzKY";
const BASE_URL = "https://api.themoviedb.org/3";
const BASE_IMG = "https://image.tmdb.org/t/p/w185";

const HEADERS = {
  "Authorization": `Bearer ${BEARER_TOKEN}`,
  "Content-Type": "application/json"
};

let todosOsFilmes = [];
let mapaGeneros = {};

// ===================================================
// busca a lista de generos da API
// ===================================================
async function buscarGeneros() {
  const url = `${BASE_URL}/genre/movie/list?language=pt-BR`;
  const resposta = await fetch(url, { headers: HEADERS });
  const dados = await resposta.json();

  dados.genres.forEach(function(genero) {
    mapaGeneros[genero.id] = genero.name;
  });

  console.log("Generos carregados:", mapaGeneros);
}

// ===================================================
// busca os filmes em cartaz
// ===================================================
async function buscarFilmes() {
  const url = `${BASE_URL}/movie/now_playing?language=pt-BR&page=1`;
  const resposta = await fetch(url, { headers: HEADERS });
  const dados = await resposta.json();

  todosOsFilmes = dados.results;
  console.log("Filmes recebidos:", todosOsFilmes);
}

// ===================================================
// cria o elemento HTML de um card de filme
// ===================================================
function criarCardFilme(filme) {
  let imagemHtml;
  if (filme.poster_path) {
    imagemHtml = `<img src="${BASE_IMG}${filme.poster_path}" alt="Poster de ${filme.title}" loading="lazy">`;
  } else {
    imagemHtml = `<div class="sem-poster">Sem imagem disponível</div>`;
  }

  let dataFormatada = "Data não informada";
  if (filme.release_date) {
    const partes = filme.release_date.split("-");
    dataFormatada = `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  const nomesGeneros = filme.genre_ids.map(function(id) {
    return mapaGeneros[id] || "Outro";
  });

  const tagsHtml = nomesGeneros.map(function(nome) {
    return `<span class="tag">${nome}</span>`;
  }).join("");

  const card = document.createElement("div");
  card.classList.add("filme");

  card.innerHTML = `
    ${imagemHtml}
    <div class="card-body">
      <h2>${filme.title}</h2>
      <p class="data-lancamento">📅 ${dataFormatada}</p>
      <p class="descricao">${filme.overview || "Sem descrição disponível."}</p>
      <div class="generos">${tagsHtml}</div>
    </div>
  `;

  return card;
}

// ===================================================
// renderiza a lista de filmes na tela
// ===================================================
function renderizarFilmes(filmes) {
  const lista = document.getElementById("listaFilmes");
  const msg = document.getElementById("mensagem");

  lista.innerHTML = "";

  if (filmes.length === 0) {
    lista.innerHTML = `<p class="sem-resultado">Nenhum filme encontrado para essa busca 😕</p>`;
    msg.textContent = "Sem resultados";
    msg.className = "mensagem";
    return;
  }

  msg.textContent = `${filmes.length} filme(s) em cartaz`;
  msg.className = "mensagem ok";

  filmes.forEach(function(filme) {
    const card = criarCardFilme(filme);
    lista.appendChild(card);
  });
}

// ===================================================
// filtra os filmes sem fazer nova requisicao na API
// ===================================================
function filtrarFilmes(texto) {
  const busca = texto.toLowerCase().trim();

  if (busca === "") {
    renderizarFilmes(todosOsFilmes);
    return;
  }

  const resultado = todosOsFilmes.filter(function(filme) {
    const titulo = filme.title.toLowerCase();
    const descricao = (filme.overview || "").toLowerCase();
    return titulo.includes(busca) || descricao.includes(busca);
  });

  renderizarFilmes(resultado);
}

// ===================================================
// configura o campo de pesquisa
// ===================================================
function configurarPesquisa() {
  const campo = document.getElementById("campoPesquisa");

  campo.addEventListener("input", function() {
    filtrarFilmes(campo.value);
  });
}

// ===================================================
// inicializa a aplicacao
// ===================================================
async function init() {
  try {
    await Promise.all([buscarGeneros(), buscarFilmes()]);

    renderizarFilmes(todosOsFilmes);
    configurarPesquisa();

  } catch (erro) {
    console.error("Deu erro ao carregar:", erro);

    const msg = document.getElementById("mensagem");
    msg.textContent = "Erro ao carregar os filmes. Verifique o token no script.js.";
    msg.className = "mensagem";
  }
}

init();