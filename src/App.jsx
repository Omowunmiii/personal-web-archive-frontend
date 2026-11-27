import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  const [pages, setPages] = useState([]);
  const [url, setUrl] = useState("");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  async function signup() {
    const res = await fetch(`${API}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setAuthMessage(res.ok ? "Signed up! Now log in." : data.error);
  }

  async function login() {
    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
      setAuthMessage("");
    } else {
      setAuthMessage(data.error);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setPages([]);
  }

  async function loadPages() {
    const res = await fetch(`${API}/pages`, { headers: authHeaders });
    if (res.status === 401) return logout();
    setPages(await res.json());
  }

  useEffect(() => {
    if (token) loadPages();
  }, [token]);

  async function savePage() {
    setMessage("Saving...");
    const res = await fetch(`${API}/pages`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    setMessage(res.ok ? "Saved!" : data.error);
    setUrl("");
    loadPages();
  }

  async function search() {
    if (!query) return loadPages();
    const res = await fetch(`${API}/search?q=${encodeURIComponent(query)}`, {
      headers: authHeaders,
    });
    setPages(await res.json());
  }

  async function recheck(id) {
    await fetch(`${API}/recheck/${id}`, { method: "POST", headers: authHeaders });
    loadPages();
  }
  if (!token) {
    return (
      <div className="container auth">
        <div className="card stack">
          <h1>My Web Archive</h1>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
          />
          <div className="row">
            <button onClick={login}>Log in</button>
            <button className="secondary" onClick={signup}>Sign up</button>
          </div>
          <p className="message">{authMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>My Web Archive</h1>
        <button className="secondary" onClick={logout}>Log out</button>
      </div>

      <div className="card">
        <div className="row">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a URL to save"
          />
          <button onClick={savePage}>Save</button>
        </div>
        <p className="message">{message}</p>
      </div>

      <div className="card">
        <div className="row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved pages"
          />
          <button onClick={search}>Search</button>
        </div>
      </div>

      <div className="card">
        {pages.length === 0 && <p className="empty">Nothing saved yet.</p>}
        {pages.map((p) => (
          <div key={p.id} className="page">
            <div>
              <div className="page-title">{p.title || p.url}</div>
              <div className="page-url">{p.url}</div>
            </div>
            <div className="page-actions">
              <span className={`badge ${p.status}`}>{p.status}</span>
              <button className="secondary" onClick={() => recheck(p.id)}>
                Re-check
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;