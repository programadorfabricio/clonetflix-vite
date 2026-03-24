import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (email === "admin@netflix.com" && senha === "123456") {
      localStorage.setItem("logado", "true");
      navigate("/home");
    } else {
      setErro("Email ou senha incorretos. Tente admin@netflix.com / 123456");
    }
  };

  return (
    <div className="login-page">
      <div className="login-overlay" />
      <nav className="login-nav">
        <h1 className="login-logo">NETCLONE</h1>
      </nav>
      <div className="login-box">
        <h2>Entrar</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
          {erro && <p className="login-erro">{erro}</p>}
          <button type="submit">Entrar</button>
        </form>
        <p className="login-dica">
          Use: <strong>admin@netflix.com</strong> / <strong>123456</strong>
        </p>
      </div>
    </div>
  );
}

export default Login;
