import { useEffect, useState } from "react";
import { Search, Plus, Shield, X, Users as UsersIcon, Crown, UserCheck } from "lucide-react";
import { api, User } from "@/lib/api";
import { formatDate, ROLE_COLORS, cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { isSuperAdmin } from "@/lib/auth";

function CreateAdminModal({ onClose, onSave }: {
  onClose: () => void;
  onSave: (data: { name: string; phone: string; password: string; role: string }) => Promise<void>;
}) {
  const [form, setForm] = useState({ name: "", phone: "", password: "", role: "admin" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(form);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl w-full max-w-sm shadow-2xl border">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="font-bold text-lg">Create Admin User</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Add a new admin or superadmin</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-xl p-3 border border-destructive/20">{error}</div>
          )}
          {[
            { label: "Full Name", key: "name", type: "text", placeholder: "John Doe" },
            { label: "Phone Number", key: "phone", type: "tel", placeholder: "9876543210" },
            { label: "Password", key: "password", type: "password", placeholder: "Min 8 chars" },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="text-sm font-semibold block mb-1.5">{label} *</label>
              <input
                type={type}
                placeholder={placeholder}
                value={(form as any)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
                required
              />
            </div>
          ))}
          <div>
            <label className="text-sm font-semibold block mb-1.5">Role</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: "admin", label: "Admin", icon: Shield, desc: "Manage orders & products" },
                { value: "superadmin", label: "Superadmin", icon: Crown, desc: "Full access" },
              ].map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.value })}
                  className={cn(
                    "flex flex-col items-start gap-1 p-3 rounded-xl border-2 text-left transition-all",
                    form.role === r.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground/40"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <r.icon size={14} className={form.role === r.value ? "text-primary" : "text-muted-foreground"} />
                    <span className="font-semibold text-sm">{r.label}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{r.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border rounded-xl py-3 text-sm font-semibold hover:bg-muted transition-colors">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-60">
              {saving ? "Creating…" : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = async () => {
    const u = await api.getUsers();
    setUsers(u);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleRoleChange = async (userId: number, newRole: string) => {
    if (!confirm(`Change this user's role to ${newRole}?`)) return;
    setUpdatingId(userId);
    try {
      await api.updateUserRole(userId, newRole);
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole as any } : u));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateAdmin = async (data: { name: string; phone: string; password: string; role: string }) => {
    await api.createAdminUser(data);
    await load();
  };

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch = !q || u.name.toLowerCase().includes(q) || u.phone.includes(q) || (u.email ?? "").toLowerCase().includes(q);
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const isSA = isSuperAdmin(currentUser);

  const roleCounts = {
    all: users.length,
    customer: users.filter((u) => u.role === "customer").length,
    admin: users.filter((u) => u.role === "admin").length,
    superadmin: users.filter((u) => u.role === "superadmin").length,
  };

  if (loading) return (
    <div className="space-y-4">
      <div className="h-8 w-40 bg-muted rounded animate-pulse" />
      <div className="h-48 bg-muted rounded-2xl animate-pulse" />
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{users.length} registered users</p>
        </div>
        {isSA && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Plus size={16} /> Add Admin
          </button>
        )}
      </div>

      {/* Role breakdown cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: "all", label: "All Users", icon: UsersIcon, color: "text-blue-600 bg-blue-50" },
          { key: "customer", label: "Customers", icon: UserCheck, color: "text-emerald-600 bg-emerald-50" },
          { key: "admin", label: "Admins", icon: Shield, color: "text-violet-600 bg-violet-50" },
          { key: "superadmin", label: "Superadmins", icon: Crown, color: "text-amber-600 bg-amber-50" },
        ].map((r) => (
          <button
            key={r.key}
            onClick={() => setRoleFilter(r.key)}
            className={cn(
              "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
              roleFilter === r.key
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card hover:bg-muted/60 border-border"
            )}
          >
            <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
              roleFilter === r.key ? "bg-white/20" : r.color.split(" ")[1])}>
              <r.icon size={16} className={roleFilter === r.key ? "text-white" : r.color.split(" ")[0]} />
            </div>
            <div>
              <p className={cn("text-lg font-bold leading-tight", roleFilter === r.key ? "text-white" : "")}>
                {(roleCounts as any)[r.key]}
              </p>
              <p className={cn("text-xs font-medium", roleFilter === r.key ? "text-white/80" : "text-muted-foreground")}>
                {r.label}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Access notice for non-superadmin */}
      {!isSA && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-sm">
          <Shield size={16} />
          <span>Role management requires Superadmin access. You can view users but cannot change roles.</span>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or email…"
          className="w-full border rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card"
        />
      </div>

      {/* Users table */}
      <div className="bg-card border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 border-b">
              <tr>
                {["User", "Phone", "Role", "Joined", ...(isSA ? ["Manage Role"] : [])].map((h) => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-muted-foreground">
                    <UsersIcon size={36} className="mx-auto mb-3 opacity-30" />
                    <p>No users found</p>
                  </td>
                </tr>
              ) : filtered.map((u) => (
                <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0",
                        u.role === "superadmin" ? "bg-amber-100 text-amber-700" :
                        u.role === "admin" ? "bg-violet-100 text-violet-700" :
                        "bg-primary/10 text-primary"
                      )}>
                        {u.name[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold">{u.name}</p>
                          {u.id === currentUser?.id && (
                            <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded font-semibold">You</span>
                          )}
                        </div>
                        {u.email && <p className="text-xs text-muted-foreground">{u.email}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground font-mono text-sm">{u.phone}</td>
                  <td className="px-5 py-4">
                    <span className={cn("text-xs font-bold px-2.5 py-1 rounded-full capitalize", ROLE_COLORS[u.role])}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground text-xs">
                    {u.createdAt ? formatDate(u.createdAt) : "—"}
                  </td>
                  {isSA && (
                    <td className="px-5 py-4">
                      {u.id !== currentUser?.id ? (
                        <select
                          value={u.role}
                          disabled={updatingId === u.id}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background disabled:opacity-50 font-medium"
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                          <option value="superadmin">Superadmin</option>
                        </select>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <CreateAdminModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateAdmin}
        />
      )}
    </div>
  );
}
