// AMANA — AI Assistant (F9, UC-09, Flow E).
//
// Permission-aware: the backend (or Demo service) only searches records
// the signed-in user may VIEW. Every answer names its source records.
// When nothing is found, the assistant says so honestly — it never
// invents an answer. Conversations are remembered per user.
// Voice (F14) wraps the same flow via the browser Web Speech API and is
// only shown when the browser supports it.

import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { AiConversation, AiMessage } from '../lib/types';

const SUGGESTIONS = [
  { en: 'Where is the land document?', bn: 'জমির কাগজ কোথায়?' },
  { en: 'Which insurance is linked to Jiban Bima?', bn: 'জীবন বীমার সঙ্গে কোন বীমা যুক্ত?' },
  { en: 'What evidence is missing for the Savar plot?', bn: 'সাভার প্লটের কোন প্রমাণ বাকি আছে?' },
  { en: 'Who can see the DPS record?', bn: 'ডিপিএস রেকর্ডটি কে দেখতে পারে?' },
];

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: unknown) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

export default function AiAssistant() {
  const { api, lang, navigate, params, toast, user } = useApp();
  const [conversations, setConversations] = useState<AiConversation[]>([]);
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState(params.aiQuestion ?? '');
  const [asking, setAsking] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition !== undefined || window.webkitSpeechRecognition !== undefined);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    api
      .listConversations()
      .then(setConversations)
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || asking) return;
    setAsking(true);
    setInput('');
    setMessages((prev) => [
      ...prev,
      { id: `local-${Date.now()}`, role: 'user', text: q, createdAt: new Date().toISOString() },
    ]);
    try {
      const answer = await api.askAi(q, activeId);
      setActiveId(answer.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          text: answer.answer,
          sources: answer.sources.length > 0 ? answer.sources : undefined,
          createdAt: new Date().toISOString(),
        },
      ]);
      const list = await api.listConversations();
      setConversations(list);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'AI request failed.', 'error');
    } finally {
      setAsking(false);
    }
  };

  const openConversation = async (id: string) => {
    try {
      const convo = await api.getConversation(id);
      setActiveId(id);
      setMessages(convo.messages);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Load failed.', 'error');
    }
  };

  const startListening = () => {
    const Ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? '';
      if (text) setInput(text);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const stopListening = () => {
    recRef.current?.stop();
    setListening(false);
  };

  const speak = (text: string) => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-4">
      {/* Conversations */}
      <div className="card h-fit p-4 lg:col-span-1">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            {lang === 'bn' ? 'কথোপকথন' : 'Conversations'}
          </h2>
          <button
            onClick={() => {
              setActiveId(undefined);
              setMessages([]);
            }}
            className="text-sm font-medium text-brand-600 dark:text-brand-300"
          >
            + {lang === 'bn' ? 'নতুন' : 'New'}
          </button>
        </div>
        <ul className="mt-3 space-y-1">
          {conversations.length === 0 && (
            <li className="text-xs text-slate-500">
              {lang === 'bn' ? 'এখনো কোনো কথোপকথন নেই।' : 'No conversations yet.'}
            </li>
          )}
          {conversations.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => void openConversation(c.id)}
                className={`block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-navy-800 ${
                  c.id === activeId ? 'bg-brand-50 font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-200' : ''
                }`}
              >
                {c.title}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-brand-50 p-3 text-xs leading-relaxed text-brand-900 dark:bg-brand-900/30 dark:text-brand-100">
          🔒{' '}
          {lang === 'bn'
            ? 'সহকারী শুধু আপনার দেখার অনুমতি আছে এমন রেকর্ড থেকে উত্তর দেয়। উৎস না থাকলে “পাইনি” বলে।'
            : 'The assistant only answers from records you are allowed to see. With no source, it says “not found”.'}
        </p>
      </div>

      {/* Chat */}
      <div className="card flex h-[70vh] flex-col p-4 lg:col-span-3">
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-3xl">💬</p>
              <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'আপনার রেকর্ড সম্পর্কে জিজ্ঞেস করুন' : 'Ask about your records'}
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'উত্তর শুধু আপনার অনুমোদিত রেকর্ড থেকে আসবে, উৎসের লিঙ্কসহ।'
                  : 'Answers come only from your authorised records, with source links.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.en}
                    onClick={() => void ask(lang === 'bn' ? s.bn : s.en)}
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {lang === 'bn' ? s.bn : s.en}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-800 dark:bg-navy-800 dark:text-slate-100'
                }`}
              >
                <p className="whitespace-pre-line">{m.text}</p>
                {m.sources && m.sources.length > 0 && (
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    {m.sources.map((s) => (
                      <button
                        key={s.recordId}
                        onClick={() => navigate('record', { recordId: s.recordId })}
                        className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-navy-900 dark:text-brand-300"
                      >
                        📄 {s.recordTitle} →
                      </button>
                    ))}
                  </span>
                )}
                {m.role === 'assistant' && ttsSupported && (
                  <button
                    onClick={() => speak(m.text)}
                    className="mt-2 text-xs font-medium opacity-70 hover:opacity-100"
                  >
                    🔊 {lang === 'bn' ? 'শুনুন' : 'Listen'}
                  </button>
                )}
              </div>
            </div>
          ))}
          {asking && <p className="text-sm text-slate-500">…</p>}
          <div ref={bottomRef} />
        </div>
        <div className="mt-3 flex gap-2">
          {speechSupported && (
            <button
              onClick={listening ? stopListening : startListening}
              className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                listening ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
              title={lang === 'bn' ? 'কণ্ঠে জিজ্ঞেস করুন' : 'Ask by voice'}
            >
              {listening ? '⏹' : '🎙️'}
            </button>
          )}
          <input
            className="input flex-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void ask(input);
            }}
            placeholder={t(lang, 'aiPlaceholder')}
          />
          <button onClick={() => void ask(input)} disabled={asking || !input.trim()} className="btn-primary">
            {lang === 'bn' ? 'পাঠান' : 'Send'}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          {lang === 'bn'
            ? `সাইন ইন করেছেন: ${user?.name ?? ''} — সহকারী শুধু আপনার অনুমোদিত রেকর্ড দেখে।`
            : `Signed in as ${user?.name ?? ''} — the assistant only sees your authorised records.`}
        </p>
      </div>
    </div>
  );
}
