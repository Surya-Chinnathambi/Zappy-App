import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Tag, Grid3x3 } from "lucide-react";
import { api, Category } from "@/lib/api";
import { cn } from "@/lib/utils";

const COLOR_OPTIONS = [
  { label: "Green", value: "#E8F5E9" },
  { label: "Blue", value: "#E3F2FD" },
  { label: "Orange", value: "#FFF3E0" },
  { label: "Pink", value: "#FCE4EC" },
  { label: "Sky", value: "#E1F5FE" },
  { label: "Lime", value: "#F1F8E9" },
  { label: "Purple", value: "#EDE7F6" },
  { label: "Yellow", value: "#FFFDE7" },
  { label: "Red", value: "#FFEBEE" },
  { label: "Teal", value: "#E0F2F1" },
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

  const autoSlug = (name: string) =>
    name.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl border">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="font-bold text-lg">{category ? "Edit Category" : "Add Category"}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{category ? "Update category details" : "Create a new product category"}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-xl p-3 border border-destructive/20">{error}</div>
          )}

          {/* Preview */}
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl border-2 border-dashed border-muted-foreground/30"
              style={{ backgroundColor: form.color }}>
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="" className="w-12 h-12 object-cover rounded-xl" />
              ) : (
                form.name[0]?.toUpperCase() || "?"
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1.5">Category Name *</label>
            <input
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm({ ...form, name, slug: autoSlug(name) });
              }}
              placeholder="e.g. Fruits & Vegetables"
              className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
              required
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1.5">Slug *</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="fruits_vegetables"
              className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 font-mono bg-background"
              required
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1.5">Image URL</label>
            <input
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://..."
              className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-2">Background Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setForm({ ...form, color: c.value })}
                  title={c.label}
                  className={cn(
                    "w-9 h-9 rounded-xl border-2 transition-all shadow-sm",
                    form.color === c.value
                      ? "border-primary scale-110 shadow-md"
                      : "border-transparent hover:border-muted-foreground/40"
                  )}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-semibold block mb-1.5">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="accent-primary w-4 h-4"
                />
                <span className="font-semibold">Active</span>
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border rounded-xl py-3 text-sm font-semibold hover:bg-muted transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-60">
              {saving ? "Saving…" : category ? "Update Category" : "Add Category"}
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
    if (!confirm("Delete this category? Products in this category will be unaffected.")) return;
    await api.deleteCategory(id);
    setCategories((c) => c.filter((cat) => cat.id !== id));
  };

  if (loading) return (
    <div className="space-y-4">
      <div className="h-8 w-44 bg-muted rounded animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );

  const activeCount = categories.filter((c) => c.active).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {categories.length} categories · {activeCount} active
          </p>
        </div>
        <button
          onClick={() => setModalCat(null)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus size={16} /> Add Category
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total", value: categories.length, icon: Grid3x3, color: "text-blue-600 bg-blue-50" },
          { label: "Active", value: activeCount, icon: Tag, color: "text-emerald-600 bg-emerald-50" },
          { label: "Hidden", value: categories.length - activeCount, icon: Tag, color: "text-gray-600 bg-gray-50" },
        ].map((s) => (
          <div key={s.label} className="bg-card border rounded-xl p-4 flex items-center gap-3">
            <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", s.color.split(" ")[1])}>
              <s.icon size={18} className={s.color.split(" ")[0]} />
            </div>
            <div>
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-card border rounded-2xl p-4 hover:shadow-md transition-all group relative overflow-hidden"
          >
            {/* Colored accent bar */}
            <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl" style={{ backgroundColor: cat.color }} />

            <div className="flex items-start gap-4 pl-3">
              <div
                className="w-14 h-14 rounded-2xl flex-shrink-0 flex items-center justify-center text-2xl shadow-sm"
                style={{ backgroundColor: cat.color }}
              >
                {cat.imageUrl ? (
                  <img src={cat.imageUrl} alt="" className="w-10 h-10 object-cover rounded-xl" />
                ) : (
                  cat.name[0]
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-base">{cat.name}</p>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">/{cat.slug}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setModalCat(cat)}
                      className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-semibold",
                    cat.active ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"
                  )}>
                    {cat.active ? "Active" : "Hidden"}
                  </span>
                  <span className="text-xs text-muted-foreground">Sort: {cat.sortOrder}</span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Add new card */}
        <button
          onClick={() => setModalCat(null)}
          className="border-2 border-dashed border-primary/30 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary/60 hover:text-primary hover:border-primary/60 hover:bg-primary/5 transition-all"
        >
          <Plus size={24} />
          <span className="text-sm font-semibold">Add Category</span>
        </button>

        {categories.length === 0 && (
          <div className="col-span-2 lg:col-span-3 text-center py-12 text-muted-foreground">
            <Tag size={36} className="mx-auto mb-3 opacity-30" />
            <p>No categories yet</p>
          </div>
        )}
      </div>

      {modalCat !== undefined && (
        <CategoryModal category={modalCat} onClose={() => setModalCat(undefined)} onSave={handleSave} />
      )}
    </div>
  );
}
