"use client";

import { authClient } from "@/src/lib/auth-client";
import { safeNextPath } from "@/src/lib/safe-next";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    const result = await authClient.signIn.email({
      email,
      password,
    });

    setPending(false);
    if (result.error) {
      setMessage(result.error.message ?? "Login failed.");
      return;
    }

    const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
    router.push(next);
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-24">
      <main className="w-full max-w-md rounded-2xl border border-[#2a2a2a] bg-[#141414] p-10 shadow-[inset_4px_0_0_0_#e10600]">
        <p className="text-sm font-medium tracking-wide text-[#ff3b30]">
          BusGo
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#f4f4f5]">
          Log in
        </h1>
        <p className="mt-3 text-base leading-7 text-[#a1a1aa]">
          Email and password only.
        </p>
        <form className="mt-8 flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="flex flex-col gap-2 text-sm text-[#f4f4f5]">
            Email
            <input
              className="h-12 rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 text-base text-[#f4f4f5] outline-none focus:border-[#e10600]"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-[#f4f4f5]">
            Password
            <input
              className="h-12 rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-4 text-base text-[#f4f4f5] outline-none focus:border-[#e10600]"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <button
            className="mt-2 inline-flex h-12 items-center justify-center rounded-full bg-[#e10600] px-6 font-medium text-white hover:bg-[#b50500] disabled:opacity-60"
            type="submit"
            disabled={pending}
          >
            {pending ? "Signing in..." : "Log in"}
          </button>
        </form>
        {message ? (
          <p className="mt-4 text-sm text-[#ff3b30]" role="status">
            {message}
          </p>
        ) : null}
        <a href="/search" className="mt-6 inline-block text-sm text-[#ff3b30]">
          Search buses
        </a>
      </main>
    </div>
  );
}
