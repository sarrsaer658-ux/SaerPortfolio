"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { adminCopy } from "@/components/admin/admin-copy";
import { signInAction } from "@/app/admin/actions";

export function AdminLoginForm() {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [state, action, pending] = useActionState(signInAction, {});

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" action={action}>
        <Link className="admin-login-brand" href="/">SAËR</Link>
        <p className="admin-eyebrow">{copy.title}</p>
        <h1>{copy.loginTitle}</h1>
        <p>{copy.loginBody}</p>
        <label className="admin-field">
          <span>{copy.email}</span>
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label className="admin-field">
          <span>{copy.password}</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {state.error && (
          <p className="admin-form-error" role="alert">
            {state.error === "invalid" ? copy.invalidInput : state.error === "not-admin" ? copy.loginRequired : state.error === "locked" ? copy.loginLocked : copy.loginError}
          </p>
        )}
        <button className="admin-button" type="submit" disabled={pending}>
          {pending ? copy.loading : copy.signIn}
        </button>
      </form>
    </main>
  );
}
