import React, { useState, useCallback, useRef } from "react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import Card from "../UI/card/Card";
import classes from "./Settings.module.scss";

type Tab = "profile" | "security" | "store" | "preferences";

interface ProfileForm {
  fullName: string;
  email: string;
  phone: string;
  jobTitle: string;
  bio: string;
  avatar: string;
}

interface PasswordForm {
  current: string;
  new: string;
  confirm: string;
}

interface StoreForm {
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  timezone: string;
  description: string;
  logo: string;
}

interface PreferencesForm {
  emailNotif: boolean;
  pushNotif: boolean;
  weeklyReport: boolean;
  twoFactor: boolean;
  language: string;
  theme: string;
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "profile", label: "Profile", icon: "solar:user-circle-bold" },
  { id: "security", label: "Security", icon: "solar:shield-keyhole-bold" },
  { id: "store", label: "Store Settings", icon: "solar:shop-2-bold" },
  { id: "preferences", label: "Preferences", icon: "solar:tuning-2-bold" },
];

function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProfileForm>({
    fullName: "Daniel Sinaga",
    email: "sinagadaniel012@gmail.com",
    phone: "+62 812 3456 7890",
    jobTitle: "Store Administrator",
    bio: "Managing MGSTORE topup operations.",
    avatar: "",
  });

  const [password, setPassword] = useState<PasswordForm>({
    current: "",
    new: "",
    confirm: "",
  });

  const [store, setStore] = useState<StoreForm>({
    storeName: "MGSTORE Topup",
    contactEmail: "support@mgstore.id",
    contactPhone: "+62 21 1234 5678",
    address: "Jl. Sudirman No. 123, Jakarta Pusat, 10220",
    currency: "IDR",
    timezone: "Asia/Jakarta (UTC+7)",
    description: "Indonesia's trusted game top-up platform — instant delivery, secure payments.",
    logo: "",
  });

  const [prefs, setPrefs] = useState<PreferencesForm>({
    emailNotif: true,
    pushNotif: true,
    weeklyReport: false,
    twoFactor: false,
    language: "id",
    theme: "auto",
  });

  const handleAvatarUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>, isLogo: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      if (isLogo) {
        setStore((p) => ({ ...p, logo: result }));
      } else {
        setProfile((p) => ({ ...p, avatar: result }));
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Profile updated successfully");
  };

  const savePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.current || !password.new) {
      toast.warning("Please fill current and new password");
      return;
    }
    if (password.new !== password.confirm) {
      toast.error("New password and confirmation do not match");
      return;
    }
    if (password.new.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    toast.success("Password changed successfully");
    setPassword({ current: "", new: "", confirm: "" });
  };

  const saveStore = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Store settings updated");
  };

  const savePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Preferences saved");
  };

  const initials = profile.fullName
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <section className={classes.container}>
      <div className={classes.header}>
        <div>
          <h2 className={classes.title}>Settings</h2>
          <p className={classes.subtitle}>Manage your profile, store info, security, and app preferences</p>
        </div>
      </div>

      <div className={classes.layout}>
        {/* Sidebar tabs */}
        <Card>
          <div className={classes.tab_list}>
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`${classes.tab_btn} ${activeTab === t.id ? classes.active : ""}`}
                onClick={() => setActiveTab(t.id)}
              >
                <Icon icon={t.icon} width="18" />
                <span>{t.label}</span>
                {activeTab === t.id && <span className={classes.tab_indicator} />}
              </button>
            ))}
          </div>
        </Card>

        {/* Content panel */}
        <div className={classes.content}>
          {activeTab === "profile" && (
            <Card>
              <div className={classes.section_header}>
                <h3>My Profile</h3>
                <p>Update your personal information and avatar</p>
              </div>

              <form onSubmit={saveProfile} className={classes.form}>
                <div className={classes.avatar_section}>
                  <div className={classes.avatar_wrap}>
                    {profile.avatar ? (
                      <img src={profile.avatar} alt="avatar" />
                    ) : (
                      <span className={classes.avatar_initials}>{initials}</span>
                    )}
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAvatarUpload(e, false)}
                      hidden
                    />
                    <button
                      type="button"
                      className={classes.btn_primary}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Icon icon="solar:camera-bold" width="16" /> Change Avatar
                    </button>
                    {profile.avatar && (
                      <button
                        type="button"
                        className={classes.btn_link}
                        onClick={() => setProfile((p) => ({ ...p, avatar: "" }))}
                      >
                        Remove
                      </button>
                    )}
                    <p className={classes.help_text}>JPG, PNG or GIF — max 2MB</p>
                  </div>
                </div>

                <div className={classes.form_row}>
                  <div className={classes.form_group}>
                    <label>Full Name</label>
                    <input
                      value={profile.fullName}
                      onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                    />
                  </div>
                  <div className={classes.form_group}>
                    <label>Job Title</label>
                    <input
                      value={profile.jobTitle}
                      onChange={(e) => setProfile((p) => ({ ...p, jobTitle: e.target.value }))}
                    />
                  </div>
                </div>

                <div className={classes.form_row}>
                  <div className={classes.form_group}>
                    <label>Email</label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                  <div className={classes.form_group}>
                    <label>Phone</label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </div>

                <div className={classes.form_group}>
                  <label>Bio</label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                  />
                </div>

                <div className={classes.form_footer}>
                  <button type="submit" className={classes.btn_save}>
                    <Icon icon="solar:check-circle-bold" width="16" /> Save Changes
                  </button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === "security" && (
            <Card>
              <div className={classes.section_header}>
                <h3>Change Password</h3>
                <p>Keep your account secure with a strong password</p>
              </div>

              <form onSubmit={savePassword} className={classes.form}>
                <div className={classes.form_group}>
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={password.current}
                    onChange={(e) => setPassword((p) => ({ ...p, current: e.target.value }))}
                    placeholder="••••••••"
                  />
                </div>

                <div className={classes.form_group}>
                  <label>New Password</label>
                  <input
                    type="password"
                    value={password.new}
                    onChange={(e) => setPassword((p) => ({ ...p, new: e.target.value }))}
                    placeholder="At least 8 characters"
                  />
                </div>

                <div className={classes.form_group}>
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    value={password.confirm}
                    onChange={(e) => setPassword((p) => ({ ...p, confirm: e.target.value }))}
                    placeholder="Re-enter new password"
                  />
                </div>

                <div className={classes.security_card}>
                  <Icon icon="solar:shield-check-bold" width="20" />
                  <div>
                    <h4>Password Tips</h4>
                    <p>Use a mix of letters, numbers, and symbols. Avoid dictionary words and personal info.</p>
                  </div>
                </div>

                <div className={classes.form_footer}>
                  <button type="submit" className={classes.btn_save}>
                    <Icon icon="solar:key-bold" width="16" /> Update Password
                  </button>
                </div>
              </form>

              <div className={classes.divider_section}>
                <div className={classes.section_header}>
                  <h3>Two-Factor Authentication</h3>
                  <p>Add an extra layer of security to your account</p>
                </div>
                <div className={classes.switch_row}>
                  <div>
                    <div className={classes.switch_title}>Enable 2FA</div>
                    <div className={classes.switch_sub}>Require a verification code on every login</div>
                  </div>
                  <button
                    className={`${classes.toggle} ${prefs.twoFactor ? classes.toggle_on : ""}`}
                    onClick={() => {
                      setPrefs((p) => ({ ...p, twoFactor: !p.twoFactor }));
                      toast.info(`2FA ${prefs.twoFactor ? "disabled" : "enabled"}`);
                    }}
                  >
                    <span className={classes.toggle_thumb} />
                  </button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === "store" && (
            <Card>
              <div className={classes.section_header}>
                <h3>Store Information</h3>
                <p>This information appears on receipts, emails, and your storefront</p>
              </div>

              <form onSubmit={saveStore} className={classes.form}>
                <div className={classes.avatar_section}>
                  <div className={classes.logo_wrap}>
                    {store.logo ? (
                      <img src={store.logo} alt="logo" />
                    ) : (
                      <Icon icon="solar:shop-2-bold" width="36" />
                    )}
                  </div>
                  <div>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAvatarUpload(e, true)}
                      hidden
                    />
                    <button
                      type="button"
                      className={classes.btn_primary}
                      onClick={() => logoInputRef.current?.click()}
                    >
                      <Icon icon="solar:upload-bold" width="16" /> Upload Logo
                    </button>
                    {store.logo && (
                      <button
                        type="button"
                        className={classes.btn_link}
                        onClick={() => setStore((p) => ({ ...p, logo: "" }))}
                      >
                        Remove
                      </button>
                    )}
                    <p className={classes.help_text}>Recommended: square 512×512px, max 2MB</p>
                  </div>
                </div>

                <div className={classes.form_group}>
                  <label>Store Name</label>
                  <input
                    value={store.storeName}
                    onChange={(e) => setStore((p) => ({ ...p, storeName: e.target.value }))}
                  />
                </div>

                <div className={classes.form_group}>
                  <label>Description</label>
                  <textarea
                    rows={2}
                    value={store.description}
                    onChange={(e) => setStore((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>

                <div className={classes.form_row}>
                  <div className={classes.form_group}>
                    <label>Contact Email</label>
                    <input
                      type="email"
                      value={store.contactEmail}
                      onChange={(e) => setStore((p) => ({ ...p, contactEmail: e.target.value }))}
                    />
                  </div>
                  <div className={classes.form_group}>
                    <label>Contact Phone</label>
                    <input
                      type="tel"
                      value={store.contactPhone}
                      onChange={(e) => setStore((p) => ({ ...p, contactPhone: e.target.value }))}
                    />
                  </div>
                </div>

                <div className={classes.form_group}>
                  <label>Address</label>
                  <input
                    value={store.address}
                    onChange={(e) => setStore((p) => ({ ...p, address: e.target.value }))}
                  />
                </div>

                <div className={classes.form_row}>
                  <div className={classes.form_group}>
                    <label>Currency</label>
                    <select
                      value={store.currency}
                      onChange={(e) => setStore((p) => ({ ...p, currency: e.target.value }))}
                    >
                      <option value="IDR">IDR — Indonesian Rupiah</option>
                      <option value="USD">USD — US Dollar</option>
                      <option value="SGD">SGD — Singapore Dollar</option>
                      <option value="MYR">MYR — Malaysian Ringgit</option>
                    </select>
                  </div>
                  <div className={classes.form_group}>
                    <label>Timezone</label>
                    <select
                      value={store.timezone}
                      onChange={(e) => setStore((p) => ({ ...p, timezone: e.target.value }))}
                    >
                      <option value="Asia/Jakarta (UTC+7)">Asia/Jakarta (UTC+7)</option>
                      <option value="Asia/Makassar (UTC+8)">Asia/Makassar (UTC+8)</option>
                      <option value="Asia/Jayapura (UTC+9)">Asia/Jayapura (UTC+9)</option>
                    </select>
                  </div>
                </div>

                <div className={classes.form_footer}>
                  <button type="submit" className={classes.btn_save}>
                    <Icon icon="solar:check-circle-bold" width="16" /> Save Store Settings
                  </button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === "preferences" && (
            <Card>
              <div className={classes.section_header}>
                <h3>Preferences</h3>
                <p>Customize notifications, language, and appearance</p>
              </div>

              <form onSubmit={savePrefs} className={classes.form}>
                <div className={classes.switch_row}>
                  <div>
                    <div className={classes.switch_title}>Email Notifications</div>
                    <div className={classes.switch_sub}>Receive order alerts and system updates via email</div>
                  </div>
                  <button
                    type="button"
                    className={`${classes.toggle} ${prefs.emailNotif ? classes.toggle_on : ""}`}
                    onClick={() => setPrefs((p) => ({ ...p, emailNotif: !p.emailNotif }))}
                  >
                    <span className={classes.toggle_thumb} />
                  </button>
                </div>

                <div className={classes.switch_row}>
                  <div>
                    <div className={classes.switch_title}>Push Notifications</div>
                    <div className={classes.switch_sub}>Show desktop notifications when this tab is open</div>
                  </div>
                  <button
                    type="button"
                    className={`${classes.toggle} ${prefs.pushNotif ? classes.toggle_on : ""}`}
                    onClick={() => setPrefs((p) => ({ ...p, pushNotif: !p.pushNotif }))}
                  >
                    <span className={classes.toggle_thumb} />
                  </button>
                </div>

                <div className={classes.switch_row}>
                  <div>
                    <div className={classes.switch_title}>Weekly Sales Report</div>
                    <div className={classes.switch_sub}>Receive a digest every Monday morning</div>
                  </div>
                  <button
                    type="button"
                    className={`${classes.toggle} ${prefs.weeklyReport ? classes.toggle_on : ""}`}
                    onClick={() => setPrefs((p) => ({ ...p, weeklyReport: !p.weeklyReport }))}
                  >
                    <span className={classes.toggle_thumb} />
                  </button>
                </div>

                <div className={classes.divider} />

                <div className={classes.form_row}>
                  <div className={classes.form_group}>
                    <label>Language</label>
                    <select
                      value={prefs.language}
                      onChange={(e) => setPrefs((p) => ({ ...p, language: e.target.value }))}
                    >
                      <option value="id">Bahasa Indonesia</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                  <div className={classes.form_group}>
                    <label>Theme</label>
                    <select
                      value={prefs.theme}
                      onChange={(e) => setPrefs((p) => ({ ...p, theme: e.target.value }))}
                    >
                      <option value="auto">System (auto)</option>
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </select>
                  </div>
                </div>

                <div className={classes.form_footer}>
                  <button type="submit" className={classes.btn_save}>
                    <Icon icon="solar:check-circle-bold" width="16" /> Save Preferences
                  </button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}

export default React.memo(Settings);
