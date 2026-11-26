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
      <div style={{ maxWidth: 400, margin: "40px auto" }}>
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
        <button onClick={login}>Log in</button>
        <button onClick={signup}>Sign up</button>
        <p>{authMessage}</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 600, margin: "40px auto" }}>
      <h1>My Web Archive</h1>
      <button onClick={logout}>Log out</button>

      <div style={{ marginTop: 16 }}>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a URL to save"
        />
        <button onClick={savePage}>Save</button>
        <p>{message}</p>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search saved pages"
      />
      <button onClick={search}>Search</button>

      {pages.map((p) => (
        <div key={p.id} style={{ margin: "12px 0" }}>
          <strong>{p.title || p.url}</strong> — {p.status}{" "}
          <button onClick={() => recheck(p.id)}>Re-check</button>
        </div>
      ))}
    </div>
  );
}

export default App;