'use client';

import { useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getRedirectResult,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile
} from 'firebase/auth';
import { auth } from '@/lib/firebaseClient';
import { useRouter } from 'next/navigation';

function prettyAuthError(err: any) {
  const code = String(err?.code || '');
  const msg = String(err?.message || '');

  if (code === 'auth/popup-blocked') {
    return 'Popup was blocked by the browser. Please allow popups for this site, then try again.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Popup was closed before completing sign-in.';
  }

  // Firebase redirect state error (common with storage-partitioned browsers / tracking prevention).
  if (msg.includes('missing initial state')) {
    return 'Google redirect login failed because browser storage (sessionStorage) is blocked/cleared. Use Google popup login, or disable tracking prevention for this site.';
  }

  return msg || 'Authentication failed';
}

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Make auth survive reloads and redirect flows as much as possible.
    setPersistence(auth, browserLocalPersistence).catch(() => null);

    // If user previously used redirect flow, this completes it.
    getRedirectResult(auth)
      .then((cred) => {
        if (cred?.user) router.push('/');
      })
      .catch((err: any) => {
        setError(prettyAuthError(err));
      });
  }, [router]);

  const handleGooglePopup = async () => {
    setError('');
    setLoading(true);

    try {
      await setPersistence(auth, browserLocalPersistence);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push('/');
    } catch (err: any) {
      setError(prettyAuthError(err));
      setLoading(false);
    }
  };

  const handleGoogleRedirect = async () => {
    setError('');
    setLoading(true);

    try {
      await setPersistence(auth, browserLocalPersistence);
      const provider = new GoogleAuthProvider();
      await signInWithRedirect(auth, provider);
      // Redirect will navigate away; no need to setLoading(false) here.
    } catch (err: any) {
      setError(prettyAuthError(err));
      setLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') || '');
    const email = String(form.get('email') || '');
    const password = String(form.get('password') || '');

    try {
      await setPersistence(auth, browserLocalPersistence);

      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name) {
          await updateProfile(cred.user, { displayName: name });
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      router.push('/');
    } catch (err: any) {
      setError(prettyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-wrap py-12">
      <div className="max-w-lg mx-auto card p-8">
        <h1 className="text-3xl font-display">{mode === 'login' ? 'Login' : 'Create Account'}</h1>
        <p className="text-sm text-slate-600 mt-2">Choose a login method.</p>

        <button
          type="button"
          onClick={handleGooglePopup}
          disabled={loading}
          className="mt-6 w-full border border-slate-200 rounded-xl px-4 py-3 font-semibold hover:border-forest-300 hover:bg-forest-50 transition"
        >
          {loading ? 'Please wait...' : 'Continue with Google'}
        </button>

        <button
          type="button"
          onClick={handleGoogleRedirect}
          disabled={loading}
          className="mt-3 w-full text-sm text-slate-700 underline underline-offset-4"
        >
          Having trouble? Try Google redirect login
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-500 font-semibold">OR</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <p className="text-sm text-slate-600">
          Use your email and password. This is Firebase Authentication (free tier).
        </p>

        <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
          {mode === 'signup' ? <input name="name" className="input" placeholder="Full name" required /> : null}
          <input name="email" type="email" className="input" placeholder="Email" required />
          <input name="password" type="password" className="input" placeholder="Password" required />
          <button className="btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Sign up'}
          </button>
        </form>

        {error ? <p className="text-sm text-red-600 mt-3">{error}</p> : null}

        <button
          onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
          className="mt-4 text-sm text-forest-700"
        >
          {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Login'}
        </button>
      </div>
    </section>
  );
}
