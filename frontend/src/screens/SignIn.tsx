// AMANA — Sign in / OTP (UC-01).
//
// Demo mode: pick a persona (Arif = owner, Sharmin / Tanvir = family),
// enter the demo OTP 1234. No password, no real OTP delivery.
// Live mode: email + password login, or request an OTP and verify it;
// a Register tab creates a real account through the backend.

import { useState } from 'react';
import { useApp } from '../lib/store';
import { t } from '../lib/i18n';
import { DEMO_OTP, DEMO_USERS } from '../lib/demo-data';

export default function SignIn() {
  const { mode, lang, api, signIn, navigate, toast } = useApp();
  const [personaId, setPersonaId] = useState(DEMO_USERS[0].id);
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown) => {
    toast(e instanceof Error ? e.message : 'Something went wrong.', 'error');
  };

  const demoSignIn = async () => {
    setBusy(true);
    try {
      const persona = DEMO_USERS.find((u) => u.id === personaId);
      if (!persona) return;
      const { user, token } = await api.verifyOtp(persona.email, otp.trim());
      signIn(user, token);
      navigate('dashboard');
    } catch (e) {
      fail(e);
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
      const { user, token } = await api.register({ name, email, password });
      signIn(user, token);
      navigate('onboarding');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const liveRequestOtp = async () => {
    setBusy(true);
    try {
      await api.requestOtp(email);
      setOtpSent(true);
      toast(lang === 'bn' ? 'OTP পাঠানো হয়েছে।' : 'OTP sent.');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const liveVerifyOtp = async () => {
    setBusy(true);
    try {
      const { user, token } = await api.verifyOtp(email, otp.trim());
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
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          {t(lang, 'signIn')} — {mode === 'demo' ? 'Demo' : 'Live'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {mode === 'demo'
            ? lang === 'bn'
              ? 'একজন ব্যক্তি বাছুন, তারপর ডেমো OTP দিন।'
              : 'Pick a person, then enter the demo OTP.'
            : lang === 'bn'
              ? 'আপনার অ্যাকাউন্টে সাইন ইন করুন।'
              : 'Sign in to your account.'}
        </p>

        {mode === 'demo' ? (
          <div className="mt-5 space-y-4">
            <div className="space-y-2">
              {DEMO_USERS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPersonaId(p.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                    personaId === p.id
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                    {p.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                      {p.name}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {p.role === 'OWNER' ? 'Owner' : 'Family member'} · {p.email}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div>
              <label className="label">OTP</label>
              <input
                className="input tracking-[0.3em]"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="1234"
                inputMode="numeric"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                {lang === 'bn'
                  ? `ডেমো OTP: ${DEMO_OTP} — শুধু ডেমো মোডে কাজ করে।`
                  : `Demo OTP: ${DEMO_OTP} — works in Demo mode only.`}
              </p>
            </div>
            <button onClick={demoSignIn} disabled={busy || otp.length < 4} className="btn-primary w-full">
              {busy ? t(lang, 'loading') : t(lang, 'signIn')}
            </button>
            <p className="text-xs text-slate-500">
              {lang === 'bn'
                ? 'টিপ: তানভীর হয়ে সাইন ইন করে জীবন বীমা রেকর্ডটি খুলে দেখুন — সার্ভার অনুমতি না থাকায় আটকে দেবে।'
                : 'Tip: sign in as Tanvir and open the Jiban Bima record — the server blocks it because he has no grant.'}
            </p>
          </div>
        ) : (
          <div className="mt-5">
            <div className="mb-4 flex rounded-full bg-slate-100 p-1 dark:bg-slate-800">
              {(['login', 'register'] as const).map((x) => (
                <button
                  key={x}
                  onClick={() => setTab(x)}
                  className={`flex-1 rounded-full py-1.5 text-sm font-medium ${
                    tab === x ? 'bg-white text-slate-900 shadow dark:bg-navy-900 dark:text-white' : 'text-slate-500'
                  }`}
                >
                  {x === 'login' ? t(lang, 'signIn') : lang === 'bn' ? 'রেজিস্টার' : 'Register'}
                </button>
              ))}
            </div>
            {tab === 'register' && (
              <div className="mb-3">
                <label className="label">{lang === 'bn' ? 'নাম' : 'Full name'}</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}
            <div className="space-y-3">
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {tab === 'login' && !otpSent && (
                <div>
                  <label className="label">Password</label>
                  <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              )}
              {tab === 'login' && (
                <>
                  <button onClick={liveLogin} disabled={busy || !email || !password} className="btn-primary w-full">
                    {busy ? t(lang, 'loading') : t(lang, 'signIn')}
                  </button>
                  <div className="text-center text-xs text-slate-400">— {lang === 'bn' ? 'অথবা OTP দিয়ে' : 'or with OTP'} —</div>
                  {!otpSent ? (
                    <button onClick={liveRequestOtp} disabled={busy || !email} className="btn-ghost w-full">
                      {lang === 'bn' ? 'OTP পাঠান' : 'Send OTP'}
                    </button>
                  ) : (
                    <>
                      <input
                        className="input tracking-[0.3em]"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="••••••"
                        inputMode="numeric"
                      />
                      <button onClick={liveVerifyOtp} disabled={busy || otp.length < 4} className="btn-primary w-full">
                        {lang === 'bn' ? 'OTP যাচাই করুন' : 'Verify OTP'}
                      </button>
                    </>
                  )}
                </>
              )}
              {tab === 'register' && (
                <button onClick={liveRegister} disabled={busy || !name || !email || !password} className="btn-primary w-full">
                  {busy ? t(lang, 'loading') : lang === 'bn' ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create account'}
                </button>
              )}
            </div>
            {tab === 'login' && (
              <p className="mt-3 text-xs text-slate-500">
                {lang === 'bn'
                  ? 'OTP শুধু লগইন যাচাই করে — এটি ডেটা ছাড়ার প্রমাণ নয়।'
                  : 'OTP only verifies login — it is never proof to release data.'}
              </p>
            )}
          </div>
        )}
      </div>
      <button onClick={() => navigate('landing')} className="mt-4 text-center text-sm text-slate-500 hover:underline">
        ← {lang === 'bn' ? 'ল্যান্ডিং পেজে ফিরুন' : 'Back to landing page'}
      </button>
    </div>
  );
}
