import React, { useEffect, useRef, useState } from "react";
import { Back, Video, Call, Menu, Emoji, Clip, Mic, Send, Reply, Ticks, Verified } from "./icons.jsx";

const fmt = (iso) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

// Renders WhatsApp-style *bold* and keeps line breaks
function renderText(text) {
  return text.split(/(\*[^*\n]+\*)/g).map((p, i) =>
    p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <b key={i}>{p.slice(1, -1)}</b> : <React.Fragment key={i}>{p}</React.Fragment>
  );
}

function Bubble({ m, first, onButton, locked }) {
  const out = m.from === "user";
  return (
    <div className={`row ${out ? "out" : "in"} ${first ? "first" : ""}`}>
      <div className="stack">
        <div className="bubble">
          <span className="txt">{renderText(m.text)}</span>
          <span className="meta">
            {fmt(m.time)}
            {out && <Ticks status={m.status} />}
          </span>
        </div>
        {m.buttons?.length > 0 && (
          <div className="btns">
            {m.buttons.map((b) => (
              <button
                key={b.id}
                className={`rbtn ${m.selected === b.id ? "picked" : ""}`}
                disabled={!!m.selected || locked}
                onClick={() => onButton(m, b)}
              >
                <Reply /> {b.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WhatsAppChat({ messages, typing, onSend, onButton, onClose }) {
  const [text, setText] = useState("");
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const submit = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setText("");
    onSend(t);
  };

  return (
    <div className="phone" role="dialog" aria-label="WhatsApp chat with Srishti Dental Clinic">
      <header className="wa-head">
        <button className="ic back" onClick={onClose} aria-label="Close chat"><Back /></button>
        <div className="avatar">S</div>
        <div className="who">
          <div className="name">Srishti Dental Clinic <Verified /></div>
          <div className="status">{typing ? "typing..." : "online"}</div>
        </div>
        <span className="ic"><Video /></span>
        <span className="ic"><Call /></span>
        <span className="ic"><Menu /></span>
      </header>

      <main className="wallpaper">
        <div className="chip">TODAY</div>
        <div className="enc">Messages and calls are end-to-end encrypted. This is a simulated chat.</div>
        {messages.map((m, i) => (
          <Bubble key={m.id} m={m} first={i === 0 || messages[i - 1].from !== m.from} onButton={onButton} locked={typing} />
        ))}
        {typing && (
          <div className="row in first">
            <div className="bubble typing"><i /><i /><i /></div>
          </div>
        )}
        <div ref={endRef} />
      </main>

      <form className="inputbar" onSubmit={submit}>
        <div className="pill">
          <span className="ic dim"><Emoji /></span>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message" aria-label="Message" />
          <span className="ic dim"><Clip /></span>
        </div>
        <button className="sendbtn" type="submit" aria-label={text.trim() ? "Send" : "Voice message"}>
          {text.trim() ? <Send /> : <Mic />}
        </button>
      </form>
    </div>
  );
}
