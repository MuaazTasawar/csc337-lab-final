"use client";

import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { type FormEvent, useState } from "react";

/** Only same-site paths, so a crafted link cannot send someone elsewhere after login. */
export const safePath = (url: string | null) => (url && /^\/(?![/\\])/.test(url) ? url : "/dashboard");

export function LoginForm() {
  const callbackUrl = safePath(useSearchParams().get("callbackUrl"));
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) return setError("Enter your username and password.");
    setError("");
    setBusy(true);
    const res = await signIn("credentials", { username, password, redirect: false }).catch(() => null);
    if (res?.ok && !res.error) return window.location.assign(callbackUrl); // full load, so the session is fresh everywhere
    setBusy(false);
    setError(res?.error === "CredentialsSignin" ? "Wrong username or password." : "Sign-in is not available right now. Try again in a minute.");
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <h1 className="text-4xl">Sign in</h1>
      <div className="flex flex-col gap-2">
        <label htmlFor="username" className="font-semibold">Username</label>
        <input id="username" autoComplete="username" autoCapitalize="none" className="field" value={username} onChange={(e) => setUsername(e.target.value)} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="font-semibold">Password</label>
        <input id="password" type="password" autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {error && <p role="alert" className="rounded-lg border-2 border-alert bg-alert-soft p-3 font-semibold">{error}</p>}
      <button className="btn text-lg" disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
      <p className="text-[15px] text-muted">Test accounts: student1 or staff1, password pass1234.</p>
    </form>
  );
}
