import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import { useLogin } from "../../../../../store/loginContext";
import classes from "./Profile.module.scss";

function Profile() {
  const { user, logout } = useLogin();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : "??";

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleProfile = () => {
    setOpen(false);
    navigate("/admin/profile");
  };

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className={classes.wrapper} ref={wrapperRef}>
      <button
        className={classes.profile}
        onClick={() => setOpen((prev) => !prev)}
        title={t("profile", "Profil")}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className={classes.profile__avatar}>{initials}</div>
        <div className={classes.profile__info}>
          <p className={classes.profile__userName}>{user?.username ?? "Admin"}</p>
          <span className={classes.profile__role}>
            {user?.roles?.[0] ?? "—"}
          </span>
        </div>
        <Icon
          icon="mdi:chevron-down"
          className={`${classes.profile__caret} ${open ? classes.open : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className={classes.menu} role="menu">
          <button
            type="button"
            className={classes.menu__item}
            onClick={handleProfile}
            role="menuitem"
          >
            <Icon icon="solar:user-outline" width="18" aria-hidden="true" />
            <span>{t("viewProfile", "Lihat Profil")}</span>
          </button>
          <div className={classes.menu__divider} />
          <button
            type="button"
            className={`${classes.menu__item} ${classes.menu__logout}`}
            onClick={handleLogout}
            role="menuitem"
          >
            <Icon icon="tabler:logout" width="18" aria-hidden="true" />
            <span>{t("logout", "Logout")}</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default Profile;
