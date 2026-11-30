const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function req(path, body) {
  const r = await fetch(BASE + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
}

export const getCampaigns = () => req("/campaigns");
export const sendChat = (session_id, payload) => req("/chat", { session_id, ...payload });
export const sendCampaign = (id, session_id) => req(`/campaigns/${id}/send`, { session_id });
