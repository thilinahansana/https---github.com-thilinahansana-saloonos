"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Back, Send } from "@/components/Icons";
import { NewBooking } from "@/components/admin/NewBooking";
import { post, update, useSalon } from "@/lib/store";
import { timeOf } from "@/lib/time";

export default function MessagesPage() {
  return <Suspense><Inbox /></Suspense>;
}

const canned = ["Yes, of course!", "Let me check and message you back.", "Your appointment is confirmed. See you soon!"];

function Inbox() {
  const s = useSalon();
  const asked = useSearchParams().get("id");
  const [id, setId] = useState<string | null>(asked);
  const [text, setText] = useState("");
  const [booking, setBooking] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const t = s.threads.find((x) => x.id === id);
  const count = t?.messages.length;

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [id, count]);

  const change = (p: { unread?: boolean; bot?: boolean }) => update((st) => ({ ...st, threads: st.threads.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
  function send(v: string) {
    if (!t || !v.trim()) return;
    update(post(t.id, [{ from: "staff", text: v.trim() }], { unread: false, bot: false }));
    setText("");
  }

  return (
    <div className={t ? "inbox has-open" : "inbox"}>
      <div className="threads">
        <h1>Messages</h1>
        <ul>{s.threads.map((x) => {
          const last = x.messages.at(-1);
          return (
            <li key={x.id}><button aria-pressed={x.id === id} className={x.unread ? "unread" : ""} onClick={() => setId(x.id)}>
              <span className="avatar">{x.name[0]}</span>
              <span><b>{x.name}</b><small>{last && last.from !== "client" ? "You: " : ""}{last?.text}</small></span>
              <small>{last && timeOf(last.at)}</small>
            </button></li>
          );
        })}</ul>
      </div>
      {t ? (
        <section className="thread" aria-label={`Chat with ${t.name}`}>
          <header>
            <button className="square back" aria-label="All messages" onClick={() => setId(null)}><Back /></button>
            <div><b>{t.name}</b><small>{t.phone || "No number yet"}</small></div>
            <label className="switch"><input type="checkbox" role="switch" checked={t.bot} onChange={() => change({ bot: !t.bot })} /><i /><span>Assistant {t.bot ? "answers" : "off"}</span></label>
            {t.client && <button className="btn small quiet" onClick={() => setBooking(true)}>Book</button>}
          </header>
          <div className="msgs" ref={log} role="log" tabIndex={0} aria-label="Messages">
            {t.messages.map((m, i) => (
              <div key={i} className={`bubble ${m.from === "client" ? "in" : "out"}`}>
                {m.from !== "client" && <small className="who">{m.from === "bot" ? "Assistant" : "You"}</small>}
                {m.text}
                {m.rows && <dl>{m.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
                <time>{timeOf(m.at)}</time>
              </div>
            ))}
          </div>
          <div className="quick">{canned.map((c) => <button key={c} onClick={() => send(c)}>{c}</button>)}{t.unread && <button onClick={() => change({ unread: false })}>Mark as read</button>}</div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <input id="reply-text" autoComplete="off" aria-label="Reply" placeholder={`Reply to ${t.name.split(" ")[0]}`} value={text} onChange={(e) => setText(e.target.value)} />
            <button aria-label="Send"><Send /></button>
          </form>
        </section>
      ) : <div className="thread none"><p>Choose a conversation to read it.</p></div>}
      {booking && t?.client && <NewBooking prefill={{ client: t.client }} onClose={() => setBooking(false)} />}
    </div>
  );
}
