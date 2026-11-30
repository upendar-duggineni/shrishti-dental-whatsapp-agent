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
  { id: 1, title: "Dental Check-up Camp" },
  { id: 2, title: "Teeth Whitening Consultation" },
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
  const addBot = (replies) => patch((ms) => [...ms, ...replies.map((r) => ({ id: r.id, from: "bot", text: r.text, buttons: r.buttons || [], time: r.timestamp }))]);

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
    } finally { setTyping(false); }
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
      addBot([{ id: uid(), text: "Couldn't load the campaign. Please check that the backend is running.", timestamp: new Date().toISOString() }]);
    } finally { setTyping(false); }
  };

  const reset = () => setState({ session: uid(), messages: [{ ...WELCOME, time: new Date().toISOString() }] });

  return (
    <>
      <ClinicWebsite onOpen={() => setOpen(true)} />
      <details className="demo-tools">
        <summary>Demo tools</summary>
        <div className="demo-tools-panel">
          <p>Preview a campaign conversation</p>
          {campaigns.map((c) => <button key={c.id} onClick={() => triggerCampaign(c.id)}>Campaign {c.id}: {c.title}</button>)}
          <button className="demo-reset" onClick={reset}>Reset conversation</button>
        </div>
      </details>
      {open && (
        <div className="chat-overlay">
          <WhatsAppChat messages={messages} typing={typing} onSend={onSend} onButton={onButton} onClose={() => setOpen(false)} />
        </div>
      )}
      {!open && <button className="fab" onClick={() => setOpen(true)} aria-label="Chat with Srishti Dental on WhatsApp"><Whatsapp /><span>Chat with us</span></button>}
    </>
  );
}

const treatments = [
  { icon: "✦", title: "Pain relief", items: "Root canal treatment · Wisdom tooth removal · Gum care · TMJ/TMD", tag: "Comfort-first care" },
  { icon: "◈", title: "Cosmetic dentistry", items: "Braces · Invisalign · Veneers · Teeth whitening · Smile makeover", tag: "Love your smile" },
  { icon: "⌁", title: "Teeth replacement", items: "Dental implants · Crowns & bridges · Dentures · Full-mouth rehabilitation", tag: "Restore confidence" },
  { icon: "✿", title: "Preventive dentistry", items: "Teeth cleaning · Kids' dental care · Bad breath treatment · Fluoride care", tag: "Care at every age" },
];

function ClinicWebsite({ onOpen }) {
  return (
    <div className="clinic-site">
      <div className="top-strip">
        <div className="site-container top-strip-inner">
          <span><i className="tiny-dot" /> Madhapur Branch</span>
          <span>Tue–Sat 9:00 AM–8:00 PM <b>·</b> Sun 11:00 AM–5:00 PM <b>·</b> Monday closed</span>
          <a href="tel:7386102171">Call: 73861 02171</a>
        </div>
      </div>
      <header className="site-header">
        <div className="site-container nav-inner">
          <a className="brand" href="#home" aria-label="Srishti Dental home">
            <span className="brand-mark">S<span>✳</span></span>
            <span className="brand-copy"><strong>Srishti Dental</strong><small>YOUR SMILE MATTERS</small></span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#treatments">Treatments</a>
            <a href="#doctor">Meet the dentist</a>
            <a href="#why-us">Why Srishti</a>
            <a href="#visit">Visit us</a>
          </nav>
          <button className="nav-cta" onClick={onOpen}> <span>✳</span> Chat with us</button>
        </div>
      </header>

      <main id="home">
        <section className="hero-section">
          <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
          <div className="site-container hero-layout">
            <div className="hero-copy">
              <div className="eyebrow"><span /> PERSONALIZED DENTAL CARE IN MADHAPUR</div>
              <h1>A healthier smile.<br /><em>A happier you.</em></h1>
              <p className="hero-lead">Thoughtful, complete dental care for you and your family — with a personal touch at every visit.</p>
              <div className="hero-actions">
                <button className="primary-cta" onClick={onOpen}>Talk to our team <span>↗</span></button>
                <a className="text-link" href="#treatments">Explore treatments <span>↓</span></a>
              </div>
              <div className="hero-proof">
                <div className="proof-avatars"><span>✳</span><span>☺</span><span>✦</span></div>
                <div><strong>Care that puts you first</strong><small>Personalized plans. Friendly people.</small></div>
              </div>
            </div>
            <div className="hero-art" aria-label="Illustration representing a healthy smile">
              <div className="art-backdrop" />
              <div className="art-spark spark-a">✳</div><div className="art-spark spark-b">✦</div><div className="art-spark spark-c">·</div>
              <div className="smile-card">
                <div className="smile-topline"><span>SRISHTI DENTAL</span><span>✳</span></div>
                <div className="smile-illustration">
                  <div className="face-halo" />
                  <div className="smile-face"><div className="face-eye eye-left" /><div className="face-eye eye-right" /><div className="cheek cheek-left" /><div className="cheek cheek-right" /><div className="nose" /><div className="smile-mouth"><div className="teeth" /></div></div>
                  <span className="floating-star star-left">✦</span><span className="floating-star star-right">✳</span>
                </div>
                <div className="smile-caption"><strong>Your smile matters.</strong><small>We’re here to help it shine.</small></div>
              </div>
              <div className="hero-note"><span>✧</span><div><strong>One-on-one attention</strong><small>Care shaped around you</small></div></div>
            </div>
          </div>
          <div className="hero-bottom site-container"><span>SCROLL TO DISCOVER</span><span className="scroll-line" /></div>
        </section>

        <section className="stats-band">
          <div className="site-container stats-grid">
            <div><strong>2015</strong><span>Established in Madhapur</span></div>
            <div><strong>6,000<span>+</span></strong><span>Smiles transformed*</span></div>
            <div><strong>7,400<span>+</span></strong><span>Teeth saved*</span></div>
            <div><strong>1:1</strong><span>Personalized attention</span></div>
          </div>
          <p className="stats-note">*Figures displayed as stated on the clinic’s official website.</p>
        </section>

        <section className="section treatments-section" id="treatments">
          <div className="site-container">
            <div className="section-heading">
              <div><div className="eyebrow"><span /> COMPLETE DENTAL CARE</div><h2>Care for every<br /><em>kind of smile.</em></h2></div>
              <p>From everyday dental health to smile transformations, explore the care you need in one welcoming clinic.</p>
            </div>
            <div className="treatment-grid">
              {treatments.map((t, i) => <article className="treatment-card" key={t.title}>
                <div className="treatment-card-top"><span className="treatment-icon">{t.icon}</span><span className="card-number">0{i + 1}</span></div>
                <div><span className="treatment-tag">{t.tag}</span><h3>{t.title}</h3><p>{t.items}</p></div>
                <button className="card-link" onClick={onOpen}>Ask about this treatment <span>↗</span></button>
              </article>)}
            </div>
            <div className="all-treatments"><span>Not sure where to start?</span><button onClick={onOpen}>Tell us what you need <span>↗</span></button></div>
          </div>
        </section>

        <section className="doctor-section" id="doctor">
          <div className="site-container doctor-layout">
            <div className="doctor-art">
              <div className="doctor-frame"><div className="doctor-monogram">Dr.<br /><strong>AM</strong></div><div className="doctor-stamp">SRISHTI<br />DENTAL <span>✳</span></div></div>
              <div className="doctor-caption"><span>MEET YOUR DENTIST</span><strong>Care with a personal touch.</strong></div>
            </div>
            <div className="doctor-copy">
              <div className="eyebrow"><span /> MEET OUR SPECIALIST</div>
              <h2>Dr. A. Manasa</h2>
              <p className="doctor-role">Founder · Srishti Dental Clinic</p>
              <p>For Dr. Manasa, dentistry brings together science, creativity and the opportunity to make a meaningful difference in people’s lives. She established Srishti Dental in Madhapur in 2015, with a focus on thoughtful treatment and individual care.</p>
              <p>Every smile is different. Her approach starts by understanding each patient and shaping a treatment plan around their needs and goals.</p>
              <button className="outline-cta" onClick={onOpen}>Ask about a consultation <span>↗</span></button>
            </div>
          </div>
        </section>

        <section className="values-section" id="why-us">
          <div className="site-container">
            <div className="values-heading"><div className="eyebrow"><span /> THE SRISHTI DIFFERENCE</div><h2>Good care starts<br />with <em>feeling cared for.</em></h2></div>
            <div className="values-grid">
              <div><span>✳</span><h3>A specialized team</h3><p>Care from a team focused on your dental health and comfort.</p></div>
              <div><span>⌁</span><h3>Modern technology</h3><p>Modern equipment and thoughtful, science-led treatment planning.</p></div>
              <div><span>♡</span><h3>A comfortable space</h3><p>A friendly, welcoming environment for individuals and families.</p></div>
              <div><span>✦</span><h3>Care you can trust</h3><p>Trained staff and a focus on high standards of sterilization.</p></div>
            </div>
          </div>
        </section>

        <section className="visit-section" id="visit">
          <div className="site-container visit-card">
            <div className="visit-copy">
              <div className="eyebrow"><span /> WE’RE EASY TO FIND</div>
              <h2>Let’s take care<br />of that <em>smile.</em></h2>
              <p>Have a question or want to plan a visit? Our team is happy to help you with the next step.</p>
              <button className="primary-cta" onClick={onOpen}>Chat with our team <span>↗</span></button>
            </div>
            <div className="visit-details">
              <div className="visit-detail"><span className="detail-icon">⌖</span><div><small>FIND US</small><strong>Srishti Dental – Madhapur</strong><p>1st Floor, K.R.B. House, H. No. 1-65/29, Road No. 9, Kakatiya Hills, Madhapur, Hyderabad – 500 081.</p></div></div>
              <div className="visit-detail"><span className="detail-icon">◷</span><div><small>CLINIC HOURS</small><strong>We’re open six days a week</strong><p>Tue–Sat: 9:00 AM–8:00 PM<br />Sunday: 11:00 AM–5:00 PM<br />Monday: Closed</p></div></div>
              <div className="visit-detail"><span className="detail-icon">↗</span><div><small>CALL THE CLINIC</small><strong><a href="tel:7386102171">73861 02171</a> · <a href="tel:7386102124">73861 02124</a></strong><p>Call us for enquiries and appointment assistance.</p></div></div>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer"><div className="site-container footer-inner"><a className="brand footer-brand" href="#home"><span className="brand-mark">S<span>✳</span></span><span className="brand-copy"><strong>Srishti Dental</strong><small>YOUR SMILE MATTERS</small></span></a><span>Personalized dental care in Madhapur, Hyderabad.</span><a href="https://srishtidentalclinic.com/" target="_blank" rel="noreferrer">Official clinic website ↗</a><small>© Srishti Dental Clinic</small></div></footer>
    </div>
  );
}
