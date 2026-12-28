// AMANA — Sign in.
// Demo: persona cards (relation · role, "invitation pending" chip) → OTP
// card, label "OTP code (demo: 1234)", 4-digit input, "Verify & enter",
// wrong-code error "Wrong code. Use the demo code 1234.", "Choose
// someone else", footnote "OTP verifies login only — it never releases
// data." A Demo sign-in opens the welcome modal.
// Live: email + password login, and "Start your family workspace"
// (register) — Live sign-in keeps the contract's password login; the
// artifact's tap-a-persona Live flow cannot be reproduced against it
// (see the alignment report). LiveSetup fields: name (owner), email
// (optional), phone (optional, +880…), plus a password (required by
// the contract).

import { useEffect, useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { Avatar } from '../components/bits';
import { ApiError } from '../lib/types';
import type { FamilyMember } from '../lib/types';

export default function SignIn() {
  const { mode, lang, api, signIn, navigate, toast, setShowOnboarding } = useApp();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(mode === 'demo');
  const [persona, setPersona] = useState<FamilyMember | null>(null);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [tab, setTab] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (mode !== 'demo') return;
    let alive = true;
    setLoadingMembers(true);
    api
      .listFamily()
      .then((list) => {
        if (alive) setMembers(list);
      })
      .catch((e) => toast(e instanceof Error ? e.message : 'Load failed.', 'error'))
      .finally(() => alive && setLoadingMembers(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, mode]);

  const fail = (e: unknown) => {
    toast(e instanceof Error ? e.message : 'Something went wrong.', 'error');
  };

  const demoVerify = async () => {
    if (!persona) return;
    setBusy(true);
    setOtpError('');
    try {
      const { user, token } = await api.verifyOtp(persona.userId, otp.trim());
      signIn(user, token);
      setShowOnboarding(true);
      navigate('dashboard');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setOtpError(lang === 'bn' ? 'ভুল কোড। ডেমো কোড 1234 ব্যবহার করুন।' : 'Wrong code. Use the demo code 1234.');
      } else {
        fail(e);
      }
    } finally {
      setBusy(false);
    }
  };

  const liveLogin = async () => {
    setBusy(true);
    try {
      const { user, token } = await api.login({ email, password });
      signIn(user, token);
      navigate('dashboard');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const liveRegister = async () => {
    setBusy(true);
    try {
      const { user, token } = await api.register({
        name: name.trim(),
        email,
        phone: phone.trim() || undefined,
        password,
      });
      signIn(user, token);
      navigate('dashboard');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="card p-6">
        <h1 className="text-xl font-semibold">
          {lang === 'bn' ? 'কে হিসেবে ঢুকবেন?' : 'Who is signing in?'}
        </h1>
        <p className="mt-1 text-sm text-[#52627a] dark:text-[#a8b3c7]">
          {mode === 'demo'
            ? lang === 'bn'
              ? 'ডেমো পরিবারের একজনকে বাছুন, তারপর OTP দিন।'
              : 'Pick a demo family member, then enter the OTP.'
            : lang === 'bn'
              ? 'লাইভ মোড — আপনার নিজের পরিবারের আসল রেকর্ড।'
              : 'Live Mode — your own family’s real records.'}
        </p>

        {mode === 'demo' ? (
          loadingMembers ? (
            <p className="py-8 text-center text-sm text-[#52627a] dark:text-[#a8b3c7]">{t(lang, 'loading')}</p>
          ) : persona === null ? (
            <div className="mt-5 space-y-2">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPersona(m);
                    setOtp('');
                    setOtpError('');
                  }}
                  className="flex w-full items-center gap-3 rounded-[20px] border border-[#d7deea] px-4 py-3 text-left transition hover:bg-[#f5f7fb] dark:border-slate-600 dark:hover:bg-[#16233f]"
                >
                  <Avatar name={m.name} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{m.name}</span>
                    <span className="block text-xs text-[#52627a] dark:text-[#a8b3c7]">
                      {m.relationship} ·{' '}
                      {m.role === 'OWNER'
                        ? lang === 'bn'
                          ? 'মালিক'
                          : 'Owner'
                        : m.role === 'EMERGENCY'
                          ? lang === 'bn'
                            ? 'জরুরি যোগাযোগ'
                            : 'Emergency contact'
                          : lang === 'bn'
                            ? 'পরিবারের সদস্য'
                            : 'Family member'}
                    </span>
                  </span>
                  {m.status === 'INVITED' && (
                    <span className="chip shrink-0 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                      {lang === 'bn' ? 'আমন্ত্রণ অপেক্ষমাণ' : 'invitation pending'}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <div className="flex items-center gap-3 rounded-[20px] bg-[#f5f7fb] px-4 py-3 dark:bg-[#16233f]">
                <Avatar name={persona.name} size={40} />
                <div>
                  <p className="text-sm font-semibold">{persona.name}</p>
                  <p className="text-xs text-[#52627a] dark:text-[#a8b3c7]">
                    {persona.relationship} · {persona.email}
                  </p>
                </div>
              </div>
              <label className="label mt-4" htmlFor="otp">
                OTP code (demo: 1234)
              </label>
              <input
                id="otp"
                className="input tracking-[0.4em]"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setOtpError('');
                }}
                placeholder="1234"
                inputMode="numeric"
                autoFocus
              />
              {otpError && <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{otpError}</p>}
              <button
                type="button"
                onClick={() => void demoVerify()}
                disabled={busy || otp.length !== 4}
                className="btn-primary mt-4 w-full"
              >
                {busy ? t(lang, 'loading') : lang === 'bn' ? 'যাচাই করে ঢুকুন' : 'Verify & enter'}
              </button>
              <button
                type="button"
                onClick={() => setPersona(null)}
                className="mt-3 w-full text-center text-sm text-[#52627a] hover:underline dark:text-[#a8b3c7]"
              >
                {lang === 'bn' ? 'অন্য কাউকে বাছুন' : 'Choose someone else'}
              </button>
              <p className="mt-4 text-xs text-[#52627a] dark:text-[#a8b3c7]">
                {lang === 'bn'
                  ? 'OTP শুধু লগইন যাচাই করে — এটি কখনো ডেটা ছাড়ার প্রমাণ নয়।'
                  : 'OTP verifies login only — it never releases data.'}
              </p>
            </div>
          )
        ) : (
          <div className="mt-5">
            <div className="mb-4 flex rounded-full bg-slate-100 p-1 dark:bg-slate-700/60">
              {(['login', 'register'] as const).map((x) => (
                <button
                  key={x}
                  type="button"
                  onClick={() => setTab(x)}
                  className={`flex-1 rounded-full py-1.5 text-sm font-medium ${
                    tab === x ? 'bg-white text-[#172033] shadow dark:bg-[#121c31] dark:text-white' : 'text-[#52627a] dark:text-[#a8b3c7]'
                  }`}
                >
                  {x === 'login'
                    ? t(lang, 'signIn')
                    : lang === 'bn'
                      ? 'আমার পরিবার শুরু করুন'
                      : 'Start my family'}
                </button>
              ))}
            </div>

            {tab === 'register' && (
              <>
                <p className="mb-3 text-sm text-[#52627a] dark:text-[#a8b3c7]">
                  {lang === 'bn'
                    ? 'লাইভ মোড সম্পূর্ণ খালি থেকে শুরু হয় — কোনো সিনথেটিক রেকর্ড নেই। আপনিই মালিক; তারপর পরিবারের সদস্যদের আমন্ত্রণ জানান এবং প্রতিটি রেকর্ডে আলাদা অনুমতি দিন। ডেমো ডেটা এখানে কখনো আসে না, আর ডেমো রিসেট কখনো আপনার লাইভ ডেটা ছোঁয় না।'
                    : 'Live Mode starts completely empty — no synthetic records. You are the owner; then invite family members and grant permission record by record. Demo data never enters here, and a demo reset never touches your live data.'}
                </p>
                <div className="mb-3">
                  <label className="label">{lang === 'bn' ? 'আপনার নাম (মালিক)' : 'Your name (owner)'}</label>
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === 'bn' ? 'যেমন: মো. শরবণ' : 'e.g. Md Shrabon'}
                  />
                </div>
                <div className="mb-3">
                  <label className="label">{lang === 'bn' ? 'ফোন (ঐচ্ছিক)' : 'Phone (optional)'}</label>
                  <input
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880…"
                  />
                </div>
              </>
            )}

            <div className="space-y-3">
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {tab === 'login' ? (
                <button
                  type="button"
                  onClick={() => void liveLogin()}
                  disabled={busy || !email || !password}
                  className="btn-primary w-full"
                >
                  {busy ? t(lang, 'loading') : t(lang, 'signIn')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void liveRegister()}
                  disabled={busy || !name.trim() || !email || !password}
                  className="btn-primary w-full"
                >
                  {busy ? t(lang, 'loading') : lang === 'bn' ? 'আমার লাইভ ওয়ার্কস্পেস তৈরি করুন' : 'Create my Live workspace'}
                </button>
              )}
            </div>
            <p className="mt-3 text-xs text-[#52627a] dark:text-[#a8b3c7]">
              {lang === 'bn'
                ? 'OTP শুধু লগইন যাচাই করে — এটি ডেটা ছাড়ার প্রমাণ নয়।'
                : 'OTP only verifies login — it is never proof to release data.'}
            </p>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => navigate('landing')}
        className="mt-4 text-center text-sm text-[#52627a] hover:underline dark:text-[#a8b3c7]"
      >
        ← {lang === 'bn' ? 'ল্যান্ডিং পেজে ফিরুন' : 'Back to landing page'}
      </button>
    </div>
  );
}
