"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "../_lib/api";
import { useAuth } from "../_components/authContext";
import { useLanguage } from "../_components/languageContext";
import Notification from "../_components/notification";
import { AccentTitle } from "../_components/accentTitle";

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useLanguage();
  const [handle, setHandle] = useState({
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const token = await authApi.login(handle.email, handle.password);
      login(token);
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="card auth-card" onSubmit={handleLogin}>
      <AccentTitle text={t("auth.login")} className="page-title" />
      {error && <Notification type="error" message={error} />}
      <label>
        {t("auth.email")}
        <input className="input" name="email" type="email" required value={handle.email} onChange={HandleInput} />
      </label>
      <label>
        {t("auth.password")}
        <input className="input" name="password" type="password" required value={handle.password} onChange={HandleInput} />
      </label>
      <button className="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? t("common.wait") : t("auth.login")}
      </button>
      <p className="muted small">
        {t("auth.noAccount")} <Link href="/signup" className="success-text">{t("auth.signup")}</Link>
      </p>
    </form>
  );
}
