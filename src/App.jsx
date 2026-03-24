import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_KEY = "573775bb6b3f93a83d81cd18071027cb";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_URL = "https://image.tmdb.org/t/p/w500";

const categorias = [
  { nome: "🔥 Em Alta", url: `${BASE_URL}/trending/movie/week?api_key=${API_KEY}&language=pt-BR` },
  { nome: "🎬 Ação", url: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=28&language=pt-BR` },
  { nome: "😂 Comédia", url: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=35&language=pt-BR` },
  { nome: "😱 Terror", url: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=27&language=pt-BR` },
  { nome: "📺 Séries", url: `${BASE_URL}/trending/tv/week?api_key=${API_KEY}&language=pt-BR` },
];

// ── Card com trailer no hover ──
function Card({ filme, onClick }) {
  const [trailerKey, setTrailerKey] = useState(null);
  const [hovering, setHovering] = useState(false);
  let hoverTimer = null;

  const handleMouseEnter = () => {
    hoverTimer = setTimeout(async () => {
      setHovering(true);
      const tipo = filme.title ? "movie" : "tv";
      const res = await axios.get(`${BASE_URL}/${tipo}/${filme.id}/videos?api_key=${API_KEY}`);
      const trailer = res.data.results.find(v => v.type === "Trailer" && v.site === "YouTube");
      if (trailer) setTrailerKey(trailer.key);
    }, 800);
  };

  const handleMouseLeave = () => {
    clearTimeout(hoverTimer);
    setHovering(false);
    setTrailerKey(null);
  };

  return (
    <div
      className={`card ${hovering ? "card-expanded" : ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onClick(filme)}
    >
      {hovering && trailerKey ? (
        <div className="card-trailer">
          <iframe
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&modestbranding=1`}
            title="trailer"
            allow="autoplay"
            frameBorder="0"
          />
          <div className="card-trailer-info">
            <p className="card-titulo">{filme.title || filme.name}</p>
            <p className="card-nota">⭐ {filme.vote_average?.toFixed(1)}</p>
          </div>
        </div>
      ) : (
        <>
          <img
            src={filme.poster_path ? `${IMG_URL}${filme.poster_path}` : "https://via.placeholder.com/200x300?text=Sem+Imagem"}
            alt={filme.title || filme.name}
          />
          <div className="card-overlay">
            <p className="card-titulo">{filme.title || filme.name}</p>
            <p className="card-nota">⭐ {filme.vote_average?.toFixed(1)}</p>
          </div>
        </>
      )}
    </div>
  );
}

// ── Linha ──
function Linha({ categoria, onFilmeClick }) {
  const [filmes, setFilmes] = useState([]);

  useEffect(() => {
    axios.get(categoria.url).then((res) => setFilmes(res.data.results));
  }, [categoria.url]);

  return (
    <div className="linha">
      <h2 className="linha-titulo">{categoria.nome}</h2>
      <div className="linha-filmes">
        {filmes.map((filme) => (
          <Card key={filme.id} filme={filme} onClick={onFilmeClick} />
        ))}
      </div>
    </div>
  );
}

// ── Modal ──
function Modal({ filme, onClose }) {
  const [trailerKey, setTrailerKey] = useState(null);

  useEffect(() => {
    if (!filme) return;
    setTrailerKey(null);
    const tipo = filme.title ? "movie" : "tv";
    axios.get(`${BASE_URL}/${tipo}/${filme.id}/videos?api_key=${API_KEY}`)
      .then(res => {
        const trailer = res.data.results.find(v => v.type === "Trailer" && v.site === "YouTube");
        if (trailer) setTrailerKey(trailer.key);
      });
  }, [filme]);

  if (!filme) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-fechar" onClick={onClose}>✕</button>

        {trailerKey ? (
          <div className="modal-video">
            <iframe
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&modestbranding=1`}
              title="trailer"
              allow="autoplay; fullscreen"
              frameBorder="0"
              allowFullScreen
            />
          </div>
        ) : (
          <img
            src={filme.backdrop_path ? `https://image.tmdb.org/t/p/w780${filme.backdrop_path}` : ""}
            alt={filme.title || filme.name}
            className="modal-img"
          />
        )}

        <div className="modal-info">
          <h2>{filme.title || filme.name}</h2>
          <p className="modal-nota">⭐ {filme.vote_average?.toFixed(1)} — {filme.release_date?.split("-")[0] || filme.first_air_date?.split("-")[0]}</p>
          <p className="modal-desc">{filme.overview || "Sem descrição disponível."}</p>
        </div>
      </div>
    </div>
  );
}

// ── App ──
function App() {
  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState([]);
  const [filmeSelecionado, setFilmeSelecionado] = useState(null);

  useEffect(() => {
    if (busca.length < 2) { setResultados([]); return; }
    const timer = setTimeout(() => {
      axios.get(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${busca}&language=pt-BR`)
        .then((res) => setResultados(res.data.results));
    }, 500);
    return () => clearTimeout(timer);
  }, [busca]);

  return (
    <div className="app">
      <nav className="nav">
        <h1 className="nav-logo">NETCLONE</h1>
        <input
          className="nav-busca"
          type="text"
          placeholder="🔍 Buscar filmes..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </nav>

      {resultados.length > 0 && (
        <div className="linha">
          <h2 className="linha-titulo">🔍 Resultados para "{busca}"</h2>
          <div className="linha-filmes">
            {resultados.map((filme) => (
              <Card key={filme.id} filme={filme} onClick={setFilmeSelecionado} />
            ))}
          </div>
        </div>
      )}

      {!busca && categorias.map((cat) => (
        <Linha key={cat.nome} categoria={cat} onFilmeClick={setFilmeSelecionado} />
      ))}

      <Modal filme={filmeSelecionado} onClose={() => setFilmeSelecionado(null)} />
    </div>
  );
}

export default App;