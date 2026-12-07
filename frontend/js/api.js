// ─────────────────────────────────────────────────────────────
// SpeedyBosh — client API vers le backend FastAPI (auth.py)
// Adapte API_BASE si ton backend tourne ailleurs qu'en local.
// ─────────────────────────────────────────────────────────────
const API_BASE = window.__SBVOCAL_API_BASE__
  || localStorage.getItem("speedybosh_api_base")
  || (["localhost", "127.0.0.1", "::1"].includes(window.location.hostname)
    ? "http://127.0.0.1:8001"
    : "");

const TOKEN_KEY = "speedybosh_token";

const Api = {
  getToken() { return localStorage.getItem(TOKEN_KEY); },
  setToken(t) { localStorage.setItem(TOKEN_KEY, t); },
  clearToken() { localStorage.removeItem(TOKEN_KEY); },

  async register(username, email, password) {
    const res = await this.request(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim(), email: email.trim().toLowerCase(), password }),
    });
    return res;
  },

  async login(email, password) {
    const res = await this.request(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    this.setToken(res.access_token);
    return res;
  },

  async me() {
    const token = this.getToken();
    if (!token) throw new Error("Non connecté");
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Session expirée");
    return res.json();
  },

  async sendMail(payload) {
    const token = localStorage.getItem("speedybosh_token");
    console.log("Envoi vers:", `${API_BASE}/mail/send`);
    const response = await fetch(`${API_BASE}/mail/send`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error("Erreur envoi mail: " + response.status);
    }
    return await response.json();
  },

  async request(url, options) {
    let res;
    try {
      res = await fetch(url, options);
    } catch (_error) {
      throw new Error(`Serveur inaccessible: ${API_BASE || "URL API non configurée"}. Démarrez le backend sur le port 8001.`);
    }

    let data = null;
    try {
      data = await res.json();
    } catch (_error) {
      if (!res.ok) throw new Error(`Erreur serveur (${res.status})`);
    }

    if (!res.ok) {
      const detail = data?.detail;
      throw new Error(typeof detail === "string" ? detail : `Erreur (${res.status})`);
    }

    return data;
  },

  logout() { this.clearToken(); },
};
