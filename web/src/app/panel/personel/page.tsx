"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type StaffRow = {
  id: string;
  full_name: string;
  email: string;
  role: "admin" | "operasyon" | "saha";
  is_active: boolean;
};

const ROLES: Array<{ id: StaffRow["role"]; label: string }> = [
  { id: "operasyon", label: "Operasyon" },
  { id: "saha", label: "Saha" },
  { id: "admin", label: "Yönetici" },
];

function roleLabel(role: string) {
  return ROLES.find((item) => item.id === role)?.label || role;
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<StaffRow["role"]>("operasyon");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: sessionData } = await supabase.auth.getSession();
    const id = sessionData.session?.user.id;
    if (!id) throw new Error("Personel oturumu gerekli.");
    const { data: me, error: meError } = await supabase
      .from("staff_profiles")
      .select("role, is_active")
      .eq("id", id)
      .maybeSingle();
    if (meError) throw meError;
    const admin = me?.role === "admin" && me?.is_active === true;
    setIsAdmin(admin);
    if (!admin) {
      setStaff([]);
      return;
    }
    const { data, error: listError } = await supabase
      .from("staff_profiles")
      .select("id, full_name, email, role, is_active")
      .order("full_name");
    if (listError) throw listError;
    setStaff((data || []) as StaffRow[]);
  }, []);

  useEffect(() => {
    load()
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Personel listesi okunamadı."))
      .finally(() => setLoading(false));
  }, [load]);

  async function addStaff(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNote("");
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("create_panel_user", {
        p_email: email.trim(),
        p_password: password,
        p_full_name: name.trim(),
        p_role: role,
      });
      if (rpcError) throw rpcError;
      const updated = Boolean((data as { updated?: boolean } | null)?.updated);
      setName("");
      setEmail("");
      setPassword("");
      setRole("operasyon");
      setNote(updated ? "Bu e-posta panele alındı ve şifresi güncellendi." : "Personel eklendi. Bu e-posta ve şifreyle panele girebilir.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Personel eklenemedi.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-sm text-ink-muted">Yükleniyor…</p>;
  if (isAdmin === false) {
    return <p className="text-sm text-ink-muted">Bu sayfa yalnızca yöneticilere açık.</p>;
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">Personel</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-muted">
        Panele girecek kişiyi e-posta ve şifresiyle ekleyin. Eklenen hesap bu bilgilerle giriş yapar.
      </p>

      {error && <p className="mt-4 text-sm text-brand">{error}</p>}
      {note && <p className="mt-4 text-sm text-ink-muted">{note}</p>}

      <form onSubmit={addStaff} className="card mt-6 grid gap-3 p-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-ink-muted">Ad soyad</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            autoComplete="name"
            className="mt-1 h-10 w-full rounded-lg border border-surface-border px-3"
          />
        </label>
        <label className="block text-sm">
          <span className="text-ink-muted">E-posta</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="off"
            className="mt-1 h-10 w-full rounded-lg border border-surface-border px-3"
          />
        </label>
        <label className="block text-sm">
          <span className="text-ink-muted">Şifre</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
            className="mt-1 h-10 w-full rounded-lg border border-surface-border px-3"
          />
        </label>
        <label className="block text-sm">
          <span className="text-ink-muted">Rol</span>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as StaffRow["role"])}
            className="mt-1 h-10 w-full rounded-lg border border-surface-border bg-white px-3"
          >
            {ROLES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <div className="sm:col-span-2">
          <button type="submit" className="btn-primary h-10 px-4" disabled={busy}>
            {busy ? "Ekleniyor" : "Panele ekle"}
          </button>
        </div>
      </form>

      <div className="mt-6 overflow-hidden rounded-2xl border border-surface-border bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-surface-border text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Ad</th>
              <th className="px-4 py-3 font-medium">E-posta</th>
              <th className="px-4 py-3 font-medium">Rol</th>
              <th className="px-4 py-3 font-medium">Durum</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {staff.map((person) => (
              <tr key={person.id}>
                <td className="px-4 py-3 font-semibold text-ink">{person.full_name}</td>
                <td className="px-4 py-3 text-ink">{person.email}</td>
                <td className="px-4 py-3 text-ink-muted">{roleLabel(person.role)}</td>
                <td className="px-4 py-3 text-ink-muted">{person.is_active ? "Aktif" : "Pasif"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
