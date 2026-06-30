import PageHeader from "../../components/PageHeader";
import { useEffect, useState } from "react";
import * as employeeService from "../../services/employeeService";
import toast from "react-hot-toast";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [emailNotifications, setEmailNotifications] = useState(
    () => localStorage.getItem("eos-email-notifications") !== "false"
  );
  const [formData, setFormData] = useState({
    phoneNumber: "",
    address: "",
    designation: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    bankAccountNumber: "",
    ifscCode: "",
  });

  const isFirstLogin = localStorage.getItem("firstLogin") === "true";

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await employeeService.getProfile();
      setProfile(data);
      setFormData({
        phoneNumber: data.phoneNumber || "",
        address: data.address || "",
        designation: data.designation || "",
        emergencyContactName: data.emergencyContactName || "",
        emergencyContactPhone: data.emergencyContactPhone || "",
        bankAccountNumber: data.bankAccountNumber || "",
        ifscCode: data.ifscCode || "",
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const next = {};
    const phone = formData.phoneNumber.trim();
    if (phone) {
      const digits = phone.replace(/[\s-]/g, "");
      if (!/^\+?\d{7,15}$/.test(digits)) {
        next.phoneNumber = "Enter a valid phone number (7-15 digits).";
      }
    }
    const emPhone = formData.emergencyContactPhone.trim();
    if (emPhone) {
      const digits = emPhone.replace(/[\s-]/g, "");
      if (!/^\+?\d{7,15}$/.test(digits)) {
        next.emergencyContactPhone = "Enter a valid phone number (7-15 digits).";
      }
    }
    const account = formData.bankAccountNumber.trim();
    if (account && !/^\d{6,18}$/.test(account)) {
      next.bankAccountNumber = "Account number should be 6-18 digits.";
    }
    const ifsc = formData.ifscCode.trim();
    if (ifsc && !/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(ifsc)) {
      next.ifscCode = "Enter a valid IFSC code (e.g. HDFC0001234).";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSaving(true);
    try {
      await employeeService.updateProfile(formData);
      localStorage.setItem("firstLogin", "false");
      toast.success(isFirstLogin ? "Onboarding completed successfully" : "Changes saved");
      fetchProfile();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const toggleEmailNotifications = () => {
    setEmailNotifications((prev) => {
      const next = !prev;
      localStorage.setItem("eos-email-notifications", String(next));
      return next;
    });
  };

  const initials = `${(profile?.firstName || "").charAt(0)}${(profile?.lastName || "").charAt(0)}`.toUpperCase() || "U";

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <PageHeader title="My Profile" subtitle="Manage your onboarding profile and preferences" />

      <div className="bg-gradient-to-r from-brand to-brand-hover rounded-2xl p-10 text-on-brand">
        <div className="flex flex-col md:flex-row md:items-center gap-8">
          <div className="w-32 h-32 rounded-full bg-on-brand/20 flex items-center justify-center text-on-brand font-semibold text-4xl">
            {initials}
          </div>
          <div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold">
              {profile?.firstName || "User"} {profile?.lastName || ""}
            </h1>
            <p className="text-on-brand mt-4 text-lg">
              {profile?.designation || "Employee"} &bull; {profile?.department || ""} Department
            </p>
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-line shadow-sm p-8">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink mb-8">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="text-sm font-medium text-muted">Full Name</label>
            <input
              type="text"
              value={`${profile?.firstName || ""} ${profile?.lastName || ""}`}
              readOnly
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Email Address</label>
            <input
              type="email"
              value={profile?.email || ""}
              readOnly
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Department</label>
            <input
              type="text"
              value={profile?.department || ""}
              readOnly
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Employee ID</label>
            <input
              type="text"
              value={profile?.employeeId || ""}
              readOnly
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Phone Number</label>
            <input
              type="text"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
            {errors.phoneNumber && <p className="text-danger text-sm mt-2">{errors.phoneNumber}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Designation</label>
            <input
              type="text"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-muted">Address</label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-line shadow-sm p-8">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink mb-8">Emergency Contact</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="text-sm font-medium text-muted">Contact Name</label>
            <input
              type="text"
              value={formData.emergencyContactName}
              onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted">Contact Phone</label>
            <input
              type="text"
              value={formData.emergencyContactPhone}
              onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
            {errors.emergencyContactPhone && <p className="text-danger text-sm mt-2">{errors.emergencyContactPhone}</p>}
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-line shadow-sm p-8">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink mb-8">Bank Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="text-sm font-medium text-muted">Account Number</label>
            <input
              type="text"
              value={formData.bankAccountNumber}
              onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
            {errors.bankAccountNumber && <p className="text-danger text-sm mt-2">{errors.bankAccountNumber}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-muted">IFSC Code</label>
            <input
              type="text"
              value={formData.ifscCode}
              onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
              className="w-full mt-3 px-4 py-3 rounded-xl bg-surface border border-line text-ink placeholder:text-muted outline-none focus:ring-2 focus:ring-brand focus:border-brand"
            />
            {errors.ifscCode && <p className="text-danger text-sm mt-2">{errors.ifscCode}</p>}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="bg-brand hover:bg-brand-hover text-on-brand px-6 py-3 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving ? "Saving..." : isFirstLogin ? "Complete Onboarding" : "Save Changes"}
        </button>
      </div>

      <div className="bg-surface rounded-2xl border border-line shadow-sm p-8">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink mb-8">Preferences</h2>
        <div className="space-y-5">
          <div className="bg-elevated border border-line rounded-2xl p-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-ink">Email Notifications</h3>
              <p className="text-muted mt-1 text-sm">Receive onboarding updates via email</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={emailNotifications}
              onClick={toggleEmailNotifications}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                emailNotifications ? "bg-brand" : "bg-line"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-surface transition-transform ${
                  emailNotifications ? "translate-x-6" : "translate-x-1"
                }`}
              ></span>
            </button>
          </div>
          <div className="bg-elevated border border-line rounded-2xl p-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-ink">Two-Factor Authentication</h3>
              <p className="text-muted mt-1 text-sm">Secure your employee account</p>
            </div>
            <button
              type="button"
              disabled
              className="bg-elevated border border-line text-muted px-5 py-2 rounded-xl cursor-not-allowed opacity-60"
            >
              Coming soon
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
