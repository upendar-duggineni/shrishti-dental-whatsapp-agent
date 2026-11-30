import React, { useCallback, useEffect, useRef, useState } from "react";
import WhatsAppChat from "./WhatsAppChat.jsx";
import { Whatsapp } from "./icons.jsx";
import { getCampaigns, sendChat, sendCampaign } from "./api.js";

const KEY = "srishti_wa_v1";
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2));
const WELCOME = {
  id: "welcome", from: "bot", time: new Date().toISOString(), buttons: [],
  text: "Hi 👋 Welcome to *Srishti Dental Clinic*, Madhapur!\nAsk me about our treatments, timings, location or how to book.",
};
const FALLBACK_CAMPAIGNS = [
  { id: 1, title: "Free Dental Check-up Camp" },
  { id: 2, title: "Teeth Whitening Festive Offer" },
  { id: 3, title: "Braces and Aligners Consultation" },
];

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.session && s?.messages?.length) return s;
  } catch {}
  return { session: uid(), messages: [WELCOME] };
}

export default function App() {
  const [state, setState] = useState(load);
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [campaigns, setCampaigns] = useState(FALLBACK_CAMPAIGNS);
  const { session, messages } = state;
  const sessionRef = useRef(session);
  sessionRef.current = session;

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }, [state]);
  useEffect(() => { getCampaigns().then(setCampaigns).catch(() => {}); }, []);

  const patch = (fn) => setState((s) => ({ ...s, messages: fn(s.messages) }));
  const setStatus = (id, status) => patch((ms) => ms.map((m) => (m.id === id ? { ...m, status } : m)));

  const addBot = (replies) =>
    patch((ms) => [...ms, ...replies.map((r) => ({ id: r.id, from: "bot", text: r.text, buttons: r.buttons || [], time: r.timestamp }))]);

  const ask = useCallback(async (userMsg, payload) => {
    patch((ms) => [...ms, userMsg]);
    setTimeout(() => setStatus(userMsg.id, "delivered"), 350);
    setTyping(true);
    try {
      const res = await sendChat(sessionRef.current, payload);
      setStatus(userMsg.id, "read");
      addBot(res.replies);
    } catch {
      setStatus(userMsg.id, "read");
      addBot([{ id: uid(), text: "Sorry, I couldn't reach the server. Please try again, or call the clinic on 73861 02171.", timestamp: new Date().toISOString() }]);
    } finally {
      setTyping(false);
    }
  }, []);

  const onSend = (text) => ask({ id: uid(), from: "user", text, time: new Date().toISOString(), status: "sent" }, { message: text });

  const onButton = (msg, btn) => {
    patch((ms) => ms.map((m) => (m.id === msg.id ? { ...m, selected: btn.id } : m)));
    ask({ id: uid(), from: "user", text: btn.title, time: new Date().toISOString(), status: "sent" }, { button_id: btn.id });
  };

  const triggerCampaign = async (id) => {
    setOpen(true);
    setTyping(true);
    try {
      const res = await sendCampaign(id, sessionRef.current);
      addBot(res.replies);
    } catch {
      addBot([{ id: uid(), text: "Couldn't load the campaign. Is the backend running?", timestamp: new Date().toISOString() }]);
    } finally {
      setTyping(false);
    }
  };

  const reset = () => setState({ session: uid(), messages: [{ ...WELCOME, time: new Date().toISOString() }] });

  return (
    <>
      <MockWebsite onOpen={() => setOpen(true)} />

      <aside className="sim" aria-label="Simulation panel">
        <h2>Simulation panel</h2>
        <p>Send a clinic campaign to the chat:</p>
        {campaigns.map((c) => (
          <button key={c.id} onClick={() => triggerCampaign(c.id)}>Campaign {c.id}: {c.title}</button>
        ))}
        <button className="ghost" onClick={reset}>Reset chat</button>
      </aside>

      {open && (
        <div className="chat-overlay">
          <WhatsAppChat
            messages={messages}
            typing={typing}
            onSend={onSend}
            onButton={onButton}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
      {!open && (
        <button className="fab" onClick={() => setOpen(true)} aria-label="Chat with us on WhatsApp"><Whatsapp /></button>
      )}
    </>
  );
}

function MockWebsite({ onOpen }) {
  const services = [
    ["Painless root canal", "Single-sitting treatment under local anaesthesia."],
    ["Invisalign and braces", "Straighter teeth, planned digitally before you start."],
    ["Implants and crowns", "Replace missing teeth with natural-looking results."],
    ["Kids' dental care", "Gentle check-ups, fluoride and sealants."],
  ];
  return (
    <div className="site">
      <nav><b>Srishti Dental</b><span>Services</span><span>Dr. Manasa</span><span>Timings</span></nav>
      <section className="hero">
        <h1>Transforming your smile, transforming your life.</h1>
        <p>Complete dental care under one roof in Madhapur, Hyderabad, with Dr. A. Manasa.</p>
        <button onClick={onOpen}>Ask us on WhatsApp</button>
      </section>
      <section className="grid">
        {services.map(([t, d]) => (<div key={t}><h3>{t}</h3><p>{d}</p></div>))}
      </section>
      <section className="info">
        <div><h3>Visit us</h3><p>1st Floor, K.R.B. House, Road No. 9, Kakatiya Hills, Madhapur, Hyderabad - 500 081</p></div>
        <div><h3>Timings</h3><p>Tue to Sat: 9 AM to 8 PM<br />Sunday: 11 AM to 5 PM<br />Monday: Closed</p></div>
      </section>
    </div>
  );
}
