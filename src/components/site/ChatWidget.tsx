"use client";

import { useEffect, useRef, useState } from "react";
import { options, respond } from "@/lib/bot";
import { useLang } from "@/lib/lang";
import { VISITOR, book, getState, post, threadOf, update, useReady, useSalon } from "@/lib/store";
import { timeOf } from "@/lib/time";
import { Close, Send, WhatsApp } from "../Icons";

export function openChat() {
  window.dispatchEvent(new Event("open-chat"));
}

/** WhatsApp-style chat. The same conversation appears in the staff inbox. */
export function ChatWidget() {
  const s = useSalon();
  const ready = useReady();
  const { lang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const thread = threadOf(s, VISITOR);
  const last = thread.messages.at(-1);
  const answered = thread.bot && s.settings.autoReply;

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("open-chat", show);
    return () => { window.removeEventListener("open-chat", show); clearTimeout(timer.current); };
  }, []);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [thread.messages.length, typing, open]);

  function send(label: string, value = label) {
    if (!label.trim() || typing) return;
    setText("");
    update(post(VISITOR, [{ from: "client", text: label.trim() }], { unread: !answered }));
    if (!answered) return;
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      const now = getState();
      const flow = threadOf(now, VISITOR).flow;
      const turn = respond(now, flow, value, lang);
      if (turn.booking) {
        const appt = book(turn.booking);
        const client = appt && getState().clients.find((c) => c.id === appt.client);
        if (client) update(post(VISITOR, [{ from: "bot", text: turn.text }], { flow: turn.flow, name: client.name, phone: client.phone, client: client.id, unread: true }));
        return;
      }
      update(post(VISITOR, [{ from: "bot", text: turn.text, rows: turn.rows }], { flow: turn.flow, bot: !turn.handover, ...(turn.handover ? { unread: true } : {}) }));
    }, 650);
  }

  if (!ready) return null;
  return (
    <>
      <button className="chat-open" onClick={() => setOpen(!open)} aria-expanded={open}>
        <WhatsApp /><span>{t("Chat with us", "අප සමඟ chat කරන්න")}</span>
      </button>
      {open && (
        <section className="chat" aria-label={t("Chat", "Chat")}>
          <header>
            <span className="avatar">{s.settings.name[0]}</span>
            <div><b>{s.settings.name}</b><small>{answered ? t("Replies straight away", "වහාම පිළිතුරු දෙයි") : t("A person will reply here", "කෙනෙක් මෙතැනින් පිළිතුරු දෙයි")}</small></div>
            <button aria-label={t("Close chat", "වසන්න")} onClick={() => setOpen(false)}><Close /></button>
          </header>
          <div className="msgs" ref={list} role="log" tabIndex={0} aria-label={t("Messages", "පණිවිඩ")}>
            <div className="bubble in">{t(`Ayubowan! Welcome to ${s.settings.name}. How can we help?`, `ආයුබෝවන්! ${s.settings.name} වෙත සාදරයෙන් පිළිගනිමු. කොහොමද උදව් කරන්නේ?`)}</div>
            {thread.messages.map((m, i) => (
              <div key={i} className={`bubble ${m.from === "client" ? "out" : "in"}`}>
                {m.from === "staff" && <small className="who">{t("Salon team", "සැලෝන් කණ්ඩායම")}</small>}
                {m.text}
                {m.rows && <dl>{m.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
                <time>{timeOf(m.at)}</time>
              </div>
            ))}
            {typing && <div className="bubble in dots" aria-label="Typing"><i /><i /><i /></div>}
          </div>
          {answered && !typing && last?.from !== "client" && (
            <div className="quick">{options(s, thread.flow, lang).map((o) => <button key={o.value} onClick={() => send(o.label, o.value)}>{o.label}</button>)}</div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <input id="chat-text" autoComplete="off" aria-label={t("Type a message", "පණිවිඩයක් ලියන්න")} placeholder={t("Type a message", "පණිවිඩයක් ලියන්න")} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} />
            <button aria-label={t("Send", "යවන්න")}><Send /></button>
          </form>
        </section>
      )}
    </>
  );
}
