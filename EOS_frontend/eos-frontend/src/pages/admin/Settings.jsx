import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader";
import { useTheme } from "../../context/ThemeContext";

const EMAIL_NOTIF_KEY = "eos-email-notifications";

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
        checked ? "bg-brand" : "bg-elevated border border-line"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-on-brand shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1 bg-muted"
        }`}
      ></span>
    </button>
  );
}

function Settings() {
  const { darkMode, toggleTheme } = useTheme();
  const [emailNotifications, setEmailNotifications] = useState(() => {
    if (typeof window === "undefined") return true;
    const stored = localStorage.getItem(EMAIL_NOTIF_KEY);
    return stored === null ? true : stored === "true";
  });

  useEffect(() => {
    localStorage.setItem(EMAIL_NOTIF_KEY, String(emailNotifications));
  }, [emailNotifications]);

  return (
    <div className="bg-surface rounded-2xl p-8 border border-line shadow-sm">
      <PageHeader title="Settings" subtitle="Manage system preferences" />

      <div className="mt-4 space-y-5">
        <div className="bg-elevated border border-line rounded-2xl p-5 flex items-center justify-between">
          <span className="font-medium text-ink">Email Notifications</span>
          <Toggle
            checked={emailNotifications}
            onChange={() => setEmailNotifications((v) => !v)}
          />
        </div>

        <div className="bg-elevated border border-line rounded-2xl p-5 flex items-center justify-between">
          <span className="font-medium text-ink">Dark Mode</span>
          <Toggle checked={!!darkMode} onChange={toggleTheme} />
        </div>
      </div>
    </div>
  );
}

export default Settings;
