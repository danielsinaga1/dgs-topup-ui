import React, { useState, useCallback } from "react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import { useLogin } from "../store/loginContext";
import { api } from "../api/apiClient";
import classes from "./UserProfile.module.scss";

interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmationPassword: string;
}

const INITIAL_FORM: ChangePasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmationPassword: "",
};

function getStrength(pw: string): { level: number; label: string; color: string } {
  if (!pw) return { level: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { level: 1, label: "Lemah", color: "#ef4444" };
  if (score === 2) return { level: 2, label: "Sedang", color: "#f59e0b" };
  if (score === 3) return { level: 3, label: "Kuat", color: "#10b981" };
  return { level: 4, label: "Sangat Kuat", color: "#6366f1" };
}

const UserProfile: React.FC = () => {
  const { user } = useLogin();

  const [form, setForm] = useState<ChangePasswordForm>(INITIAL_FORM);
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<ChangePasswordForm>>({});

  const strength = getStrength(form.newPassword);
  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : "??";

  const validate = (): boolean => {
    const e: Partial<ChangePasswordForm> = {};
    if (!form.currentPassword) e.currentPassword = "Password saat ini wajib diisi";
    if (!form.newPassword) e.newPassword = "Password baru wajib diisi";
    else if (form.newPassword.length < 8) e.newPassword = "Minimal 8 karakter";
    if (!form.confirmationPassword) e.confirmationPassword = "Konfirmasi password wajib diisi";
    else if (form.newPassword !== form.confirmationPassword)
      e.confirmationPassword = "Password tidak cocok";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  }, []);

  const toggleShow = (field: keyof typeof show) =>
    setShow(prev => ({ ...prev, [field]: !prev[field] }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await api.post("/api/users/changePassword", form);
      toast.success("Password berhasil diubah!");
      setForm(INITIAL_FORM);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengubah password");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={classes.root}>
      <div className={classes.page_header}>
        <h2 className={classes.page_title}>Profil Pengguna</h2>
        <p className={classes.page_sub}>Kelola informasi akun dan keamanan Anda</p>
      </div>

      <div className={classes.grid}>
        {/* ── Info card ─────────────────────────────── */}
        <div className={classes.card}>
          <h3 className={classes.card_title}>
            <Icon icon="solar:user-bold" width="18" />
            Informasi Akun
          </h3>

          <div className={classes.avatar_row}>
            <div className={classes.avatar}>{initials}</div>
            <div>
              <p className={classes.display_name}>{user?.username}</p>
              <p className={classes.display_email}>{user?.email}</p>
            </div>
          </div>

          <div className={classes.divider} />

          <div className={classes.info_list}>
            <div className={classes.info_row}>
              <span className={classes.info_label}>
                <Icon icon="solar:user-outline" width="15" />
                Username
              </span>
              <span className={classes.info_value}>{user?.username ?? "—"}</span>
            </div>
            <div className={classes.info_row}>
              <span className={classes.info_label}>
                <Icon icon="solar:letter-outline" width="15" />
                Email
              </span>
              <span className={classes.info_value}>{user?.email ?? "—"}</span>
            </div>
            <div className={classes.info_row}>
              <span className={classes.info_label}>
                <Icon icon="solar:shield-check-outline" width="15" />
                Role
              </span>
              <div className={classes.badges}>
                {user?.roles?.map(r => (
                  <span key={r} className={classes.badge}>{r}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Change password card ───────────────────── */}
        <div className={classes.card}>
          <h3 className={classes.card_title}>
            <Icon icon="solar:lock-password-bold" width="18" />
            Ubah Password
          </h3>

          <form onSubmit={handleSubmit} noValidate className={classes.form}>
            {/* Current password */}
            <PasswordField
              label="Password Saat Ini"
              name="currentPassword"
              value={form.currentPassword}
              visible={show.current}
              onToggle={() => toggleShow("current")}
              onChange={handleChange}
              placeholder="Masukkan password saat ini"
              error={errors.currentPassword}
              autoComplete="current-password"
            />

            {/* New password */}
            <PasswordField
              label="Password Baru"
              name="newPassword"
              value={form.newPassword}
              visible={show.new}
              onToggle={() => toggleShow("new")}
              onChange={handleChange}
              placeholder="Masukkan password baru"
              error={errors.newPassword}
              autoComplete="new-password"
            >
              {form.newPassword && (
                <div className={classes.strength_wrap}>
                  <div className={classes.strength_bar}>
                    {[1, 2, 3, 4].map(i => (
                      <div
                        key={i}
                        className={classes.strength_seg}
                        style={{ background: i <= strength.level ? strength.color : undefined }}
                      />
                    ))}
                  </div>
                  <span className={classes.strength_label} style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </PasswordField>

            {/* Confirm password */}
            <PasswordField
              label="Konfirmasi Password"
              name="confirmationPassword"
              value={form.confirmationPassword}
              visible={show.confirm}
              onToggle={() => toggleShow("confirm")}
              onChange={handleChange}
              placeholder="Ulangi password baru"
              error={errors.confirmationPassword}
              autoComplete="new-password"
              matchIcon={
                form.confirmationPassword
                  ? form.newPassword === form.confirmationPassword
                    ? "match"
                    : "no-match"
                  : undefined
              }
            />

            <div className={classes.hint_box}>
              <Icon icon="solar:info-circle-outline" width="15" />
              <ul>
                <li>Minimal 8 karakter</li>
                <li>Kombinasi huruf besar, angka &amp; simbol lebih aman</li>
              </ul>
            </div>

            <button type="submit" className={classes.btn_submit} disabled={isSubmitting}>
              {isSubmitting ? (
                <><span className={classes.spinner} /> Menyimpan...</>
              ) : (
                <><Icon icon="solar:lock-password-bold" width="17" /> Ubah Password</>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

/* ── reusable password field ──────────────────────────────── */
interface PFProps {
  label: string;
  name: string;
  value: string;
  visible: boolean;
  onToggle: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  error?: string;
  autoComplete?: string;
  matchIcon?: "match" | "no-match";
  children?: React.ReactNode;
}

const PasswordField: React.FC<PFProps> = ({
  label, name, value, visible, onToggle, onChange,
  placeholder, error, autoComplete, matchIcon, children,
}) => (
  <div className={classes.field}>
    <label className={classes.field_label}>{label}</label>
    <div className={`${classes.input_wrap} ${error ? classes.input_error : ""}`}>
      <Icon icon="solar:lock-outline" width="17" className={classes.icon_left} />
      <input
        type={visible ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={classes.input}
        autoComplete={autoComplete}
      />
      {matchIcon && (
        <Icon
          icon={matchIcon === "match" ? "solar:check-circle-bold" : "solar:close-circle-bold"}
          width="17"
          style={{ color: matchIcon === "match" ? "#10b981" : "#ef4444", flexShrink: 0 }}
        />
      )}
      <button type="button" className={classes.eye_btn} onClick={onToggle} tabIndex={-1}>
        <Icon icon={visible ? "solar:eye-closed-outline" : "solar:eye-outline"} width="17" />
      </button>
    </div>
    {children}
    {error && <p className={classes.field_error}>{error}</p>}
  </div>
);

export default UserProfile;
