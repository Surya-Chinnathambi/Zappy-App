import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { api, Category } from "@/lib/api";
import { cn } from "@/lib/utils";

const COLOR_OPTIONS = [
  { label: "Green", value: "#E8F5E9" },
  { label: "Blue", value: "#E3F2FD" },
  { label: "Orange", value: "#FFF3E0" },
  { label: "Pink", value: "#FCE4EC" },
  { label: "Light Blue", value: "#E1F5FE" },
  { label: "Lime", value: "#F1F8E9" },
  { label: "Purple", value: "#EDE7F6" },
  { label: "Yellow", value: "#FFFDE7" },
];

function CategoryModal({ category, onClose, onSave }: {
  category: Category | null;
  onClose: () => void;
  onSave: (data: Partial<Category>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: category?.name ?? "",
    slug: category?.slug ?? "",
    imageUrl: category?.imageUrl ?? "",
    color: category?.color ?? "#E8F5E9",
    sortOrder: String(category?.sortOrder ?? 0),
    active: category?.active ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, sortOrder: Number(form.sortOrder) });
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const autoSlug = (name: string) => name.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold">{category ? "Edit Category" : "Add Category"}</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">{error}</div>}
          <div>
            <label className="text-sm font-medium block mb-1">Category Name *</label>
            <input value={form.name} onChange={(e) => {
              const name = e.target.value;
              setForm({ ...form, name, slug: autoSlug(name) });
            }}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" required />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Slug *</label>
            <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" required />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Image URL</label>
            <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://..." className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-2">Background Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setForm({ ...form, color: c.value })}
                  className={cn("w-8 h-8 rounded-lg border-2 transition-all", form.color === c.value ? "border-primary scale-110" : "border-transparent")}
                  style={{ backgroundColor: c.value }}
                  title={c.label}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Sort Order</label>
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-primary" />
                Active
              </label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border rounded-lg py-2.5 text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60">
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalCat, setModalCat] = useState<Category | null | undefined>(undefined);

  const load = async () => {
    const cats = await api.getCategories();
    setCategories(cats);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (data: Partial<Category>) => {
    if (modalCat) {
      await api.updateCategory(modalCat.id, data);
    } else {
      await api.createCategory(data);
    }
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this category?")) return;
    await api.deleteCategory(id);
    setCategories((c) => c.filter((cat) => cat.id !== id));
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{categories.length} categories</p>
        </div>
        <button onClick={() => setModalCat(null)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors">
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-card border rounded-xl p-4 flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ backgroundColor: cat.color }}>
              {cat.imageUrl ? (
                <img src={cat.imageUrl} alt="" className="w-10 h-10 object-cover rounded-lg" />
              ) : (
                <span className="text-xl">{cat.name[0]}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{cat.name}</p>
              <p className="text-xs text-muted-foreground">/{cat.slug}</p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", cat.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700")}>
                  {cat.active ? "Active" : "Hidden"}
                </span>
                <span className="text-xs text-muted-foreground">Order: {cat.sortOrder}</span>
              </div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => setModalCat(cat)} className="p-1.5 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
                <Pencil size={15} />
              </button>
              <button onClick={() => handleDelete(cat.id)} className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors text-muted-foreground hover:text-destructive">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}

        {categories.length === 0 && (
          <div className="col-span-3 text-center py-12 text-muted-foreground">No categories yet</div>
        )}
      </div>

      {modalCat !== undefined && (
        <CategoryModal category={modalCat} onClose={() => setModalCat(undefined)} onSave={handleSave} />
      )}
    </div>
  );
}
