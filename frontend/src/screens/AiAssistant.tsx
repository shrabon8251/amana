// AMANA — AI Assistant.
// Record answers come from records you may access, with their source
// shown. General questions get a brief general-knowledge answer, never
// presented as coming from your records. One fixed-height Card, scrollable
// messages (auto-scrolls), suggestion chips always visible below the
// messages, input pinned at bottom. Mic: Web Speech STT bn-BD/en-US.
// Listen: TTS bn-BD/en-US. Answers never leak record ids; sources are
// chips that open the record (permission-checked).

import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import type { AiAnswer, AiMessage } from '../lib/types';

const SUGGESTIONS: { en: string; bn: string }[] = [
  { en: 'Where is the land document?', bn: 'জমির দলিল কোথায় আছে?' },
  { en: 'What is the Jiban Bima policy reference?', bn: 'জীবন বিমার পলিসি নম্বর কত?' },
  { en: 'How much is the home loan EMI?', bn: 'বাড়ির লোনের EMI কত?' },
  { en: 'Which records have no evidence?', bn: 'আমার পাসপোর্ট কোথায়?' },
];

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const getSpeechRecognition = (): (new () => SpeechRecognitionLike) | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export default function AiAssistant() {
  const { api, lang, navigate, openDenial, toast, user } = useApp();
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [sttSupported] = useState(() => getSpeechRecognition() !== null);
  const [speakSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
  );
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    messagesScrollRef.current?.scrollTo({
      top: messagesScrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, typing]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || pending) return;
    const now = new Date().toISOString();
    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, role: 'user', text: question, createdAt: now },
    ]);
    setInput('');
    setPending(true);
    setTyping(true);
    try {
      const answer: AiAnswer = await api.askAi(question, conversationId ?? undefined);
      setConversationId(answer.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          text: answer.answer,
          sources: answer.sources,
          createdAt: new Date().toISOString(),
        },
      ]);
      // Keep the searched-count visible on the assistant message.
      setMessages((prev) =>
        prev.map((m) =>
          m.id.startsWith('asst-') && m.text === answer.answer
            ? { ...m, sources: answer.sources }
            : m,
        ),
      );
      // Attach searchedCount via a follow-up state update is not possible
      // on AiMessage; the demo service includes it in the answer and the
      // UI reads it from the latest answer below.
      setLastAnswer(answer);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            lang === 'bn'
              ? 'দুঃখিত, কিছু ভুল হয়েছে। আবার চেষ্টা করুন।'
              : 'Sorry, something went wrong. Please try again.',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setPending(false);
      setTyping(false);
    }
  };

  const [lastAnswer, setLastAnswer] = useState<AiAnswer | null>(null);

  const openSource = async (recordId: string, recordTitle: string) => {
    try {
      await api.getRecord(recordId);
      navigate('records', { recordId });
    } catch (e) {
      if (
        e instanceof Error &&
        (e.message.includes('403') || e.message.toLowerCase().includes('denied'))
      ) {
        openDenial({ recordId, recordTitle, message: e.message });
      } else {
        toast(e instanceof Error ? e.message : 'Could not open record.', 'error');
      }
    }
  };

  const speak = (text: string) => {
    if (!speakSupported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    const Ctor = getSpeechRecognition();
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
    };
    recognition.onerror = () => {
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const newChat = () => {
    setMessages([]);
    setConversationId(null);
    setLastAnswer(null);
    setInput('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{t(lang, 'aiAssistant')}</h1>
        <p className="text-sm text-[#52627a] dark:text-[#a8b3c7]">
          {lang === 'bn'
            ? 'আপনার অনুমতিপ্রাপ্ত রেকর্ড থেকে উত্তর দেয় — সেই উত্তরগুলোর সঙ্গে উৎস থাকে। সাধারণ প্রশ্নের উত্তর সংক্ষেপে সাধারণ জ্ঞান থেকে দেওয়া হয়, আপনার রেকর্ড থেকে নয়।'
            : 'Answers from the records you may access — those answers carry their source. General questions get a brief general-knowledge answer, not from your records.'}
        </p>
      </div>

      <div className="card flex h-[calc(100dvh-330px)] min-h-[430px] flex-col overflow-hidden lg:h-[calc(100dvh-300px)]">
        <div ref={messagesScrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 && !typing && (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-[#52627a] dark:text-[#a8b3c7]">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#dfe9ff] text-2xl dark:bg-[#1b3268]">
                ⌕
              </span>
              <p>
                {lang === 'bn'
                  ? `আপনি ${user?.name ?? ''} হিসেবে প্রশ্ন করছেন। সহকারী শুধু আপনার VIEW অনুমতিপ্রাপ্ত রেকর্ডই দেখতে পারে — লক করা রেকর্ড তার কাছেও অদৃশ্য।`
                  : `Asking as ${user?.name ?? ''}. The assistant can only see records you hold VIEW on — locked records are invisible to it too.`}
              </p>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                  m.role === 'user'
                    ? 'rounded-br-md bg-[#2457d6] text-white dark:bg-[#60a5fa] dark:text-[#0b1120]'
                    : 'rounded-bl-md bg-slate-100 dark:bg-slate-700/60'
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.role === 'assistant' && m.sources && m.sources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.sources.map((s) => (
                      <button
                        key={s.recordId}
                        type="button"
                        onClick={() => void openSource(s.recordId, s.recordTitle)}
                        className="rounded-full border border-[#d7deea] bg-white px-2 py-0.5 text-xs text-[#2457d6] dark:border-slate-600 dark:bg-[#121c31] dark:text-[#93c5fd]"
                      >
                        📄 {s.recordTitle}
                      </button>
                    ))}
                  </div>
                )}
                {m.role === 'assistant' && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#52627a] dark:text-[#a8b3c7]">
                    {lastAnswer && typeof lastAnswer.searchedCount === 'number' && m.id.startsWith('asst-') && (
                      <span>
                        {lang === 'bn'
                          ? `${lastAnswer.searchedCount}টি অনুমতিপ্রাপ্ত রেকর্ড খোঁজা হয়েছে`
                          : `Searched ${lastAnswer.searchedCount} permitted records only`}
                      </span>
                    )}
                    {speakSupported && (
                      <button type="button" onClick={() => speak(m.text)} className="hover:underline">
                        🔊 {lang === 'bn' ? 'শুনুন' : 'Listen'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 dark:bg-slate-700/60">
                <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />
                <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
                <span className="ml-2 text-xs text-[#52627a] dark:text-[#a8b3c7]">
                  {lang === 'bn' ? 'আপনার অনুমতিপ্রাপ্ত রেকর্ড খুঁজছি…' : 'Searching your permitted records…'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#d7deea] px-3 pt-3 dark:border-slate-700">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={s.en}
                  type="button"
                  onClick={() => void send(lang === 'bn' ? s.bn : s.en)}
                  disabled={pending}
                  className={`rounded-full border border-[#d7deea] px-2.5 py-1 text-xs dark:border-slate-600 ${
                    i >= 2 ? 'hidden sm:block' : ''
                  } hover:border-[#2457d6] hover:text-[#2457d6] dark:hover:text-[#93c5fd] disabled:opacity-50`}
                >
                  {lang === 'bn' ? s.bn : s.en}
                </button>
              ))}
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={newChat}
                className="shrink-0 text-xs text-[#2457d6] hover:underline dark:text-[#93c5fd]"
              >
                {lang === 'bn' ? 'নতুন চ্যাট' : 'New chat'}
              </button>
            )}
          </div>
        </div>

        <form
          className="border-t border-[#d7deea] p-3 dark:border-slate-700"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={listening ? stopListening : startListening}
              disabled={!sttSupported}
              aria-label={listening ? 'Stop listening' : 'Start listening'}
              title={
                sttSupported
                  ? listening
                    ? lang === 'bn'
                      ? 'শোনা বন্ধ করুন'
                      : 'Stop listening'
                    : lang === 'bn'
                      ? 'কণ্ঠে প্রশ্ন করুন'
                      : 'Ask by voice'
                  : lang === 'bn'
                    ? 'এই ব্রাউজারে ভয়েস ইনপুট নেই — Chrome ব্যবহার করুন, বা লিখুন।'
                    : 'Voice input is not available in this browser — use Chrome, or type your question.'
              }
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-base ${
                listening
                  ? 'border-red-500 bg-red-50 text-red-600 dark:bg-red-900/30'
                  : 'border-[#d7deea] text-[#52627a] dark:border-slate-600 dark:text-[#a8b3c7]'
              } disabled:opacity-40`}
            >
              {listening ? '■' : '🎤'}
            </button>
            <input
              className="input flex-1"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                listening
                  ? lang === 'bn'
                    ? 'শুনছি… বলুন, তারপর পাঠান'
                    : 'Listening… speak, then send'
                  : lang === 'bn'
                    ? 'আপনার পরিবারের রেকর্ড সম্পর্কে জিজ্ঞাসা করুন…'
                    : 'Ask about your family records…'
              }
              aria-label={t(lang, 'askAi')}
            />
            <button
              type="submit"
              disabled={!input.trim() || pending}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2457d6] text-white disabled:opacity-50 dark:bg-[#60a5fa] dark:text-[#0b1120]"
              aria-label="Send"
            >
              ➤
            </button>
          </div>
          {!sttSupported && (
            <p className="mt-2 text-xs text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn'
                ? 'ভয়েস ইনপুট এই ব্রাউজারে নেই — Chrome ব্যবহার করুন, বা লিখুন।'
                : 'Voice input is not available in this browser — use Chrome, or type your question.'}
            </p>
          )}
        </form>
      </div>

      <p className="text-center text-xs text-[#52627a] dark:text-[#a8b3c7]">
        {lang === 'bn'
          ? 'প্রতিটি প্রশ্ন ও তার উৎস অডিট ট্রেইলে লেখা হয়। AI কখনো মালিকানা অনুমান করে না বা আইনি সিদ্ধান্ত নেয় না।'
          : 'Every question and its sources are written to the audit trail. The AI never infers ownership or makes legal decisions.'}
      </p>
    </div>
  );
}

