"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi, favoriteApi, mealPlanApi, pantryApi, shoppingApi } from "../_lib/api";
import { PageMessage, User } from "../_lib/types";
import { useAuth } from "../_components/authContext";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import { AccentTitle } from "../_components/accentTitle";

interface ProfileStats {
  pantryCount: number;
  totalItemsBought: number;
  favoriteCount: number;
  mealPlanCount: number;
}

function ProfileContent() {
  const router = useRouter();
  const { login, logout } = useAuth();
  const { t } = useLanguage();
  const [profile, setProfile] = useState<User | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<PageMessage | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [user, pantry, shopping, favorites, plans] = await Promise.all([
          authApi.getProfile(),
          pantryApi.getAll(),
          shoppingApi.getAll(),
          favoriteApi.getAll(),
          mealPlanApi.getAll(),
        ]);
        setProfile(user);
        setUsername(user.username);
        setStats({
          pantryCount: pantry.length,
          totalItemsBought: shopping.reduce((count, item) => (item.isPurchased ? count + 1 : count), 0),
          favoriteCount: favorites.length,
          mealPlanCount: plans.length,
        });
      } catch (err) {
        setMessage({ type: "error", text: (err as Error).message });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const result = await authApi.updateProfile(username);
      setProfile(result.user);
      login(result.token);
      setMessage({ type: "success", text: t("profile.saved") });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (isLoading) return <LoadingState />;

  return (
    <div>
      <AccentTitle text={t("profile.title")} className="page-title" />
      {message && <Notification type={message.type} message={message.text} onClose={() => setMessage(null)} />}

      {profile && (
        <div className="two-columns">
          <form className="card ingredient-form" onSubmit={handleSave}>
            <label>
              {t("auth.username")}
              <input className="input" required value={username} onChange={(event) => setUsername(event.target.value)} />
            </label>
            <label>
              {t("auth.email")}
              <input className="input" value={profile.email} disabled />
            </label>
            {profile.createdAt && (
              <p className="muted small">{t("profile.joined", { date: profile.createdAt.slice(0, 10) })}</p>
            )}
            <div className="form-actions">
              <button type="submit" className="btn">{t("common.save")}</button>
              <button type="button" className="btn btn-danger" onClick={handleLogout}>{t("nav.logout")}</button>
            </div>
          </form>

          {stats && (
            <div className="stats">
              <div className="card"><p className="muted">{t("profile.fridgeItems")}</p><p className="stat-value">{stats.pantryCount}</p></div>
              <div className="card"><p className="muted">{t("profile.bought")}</p><p className="stat-value">{stats.totalItemsBought}</p></div>
              <div className="card"><p className="muted">{t("profile.favorites")}</p><p className="stat-value">{stats.favoriteCount}</p></div>
              <div className="card"><p className="muted">{t("profile.plans")}</p><p className="stat-value">{stats.mealPlanCount}</p></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedPage>
      <ProfileContent />
    </ProtectedPage>
  );
}
