"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "../_lib/api";
import { useAuth } from "../_components/authContext";
import { useLanguage } from "../_components/languageContext";
import Notification from "../_components/notification";
import { AccentTitle } from "../_components/accentTitle";

export default function Signup() {
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useLanguage();
  const [handle, setHandle] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const HandleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHandle({
      ...handle,
      [e.target.name]: e.target.value,
    });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const token = await authApi.signup(handle.username, handle.email, handle.password);
      login(token);
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="card auth-card" onSubmit={handleSignup}>
      <AccentTitle text={t("auth.signup")} className="page-title" />
      {error && <Notification type="error" message={error} />}
      <label>
        {t("auth.username")}
        <input className="input" name="username" required value={handle.username} onChange={HandleInput} />
      </label>
      <label>
        {t("auth.email")}
        <input className="input" name="email" type="email" required value={handle.email} onChange={HandleInput} />
      </label>
      <label>
        {t("auth.passwordHint")}
        <input
          className="input"
          name="password"
          type="password"
          required
          minLength={6}
          value={handle.password}
          onChange={HandleInput}
        />
      </label>
      <button className="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? t("common.wait") : t("auth.signup")}
      </button>
      <p className="muted small">
        {t("auth.haveAccount")} <Link href="/login" className="success-text">{t("auth.login")}</Link>
      </p>
    </form>
  );
}
