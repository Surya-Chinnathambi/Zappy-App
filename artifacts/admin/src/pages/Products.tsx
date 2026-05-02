import { useEffect, useRef, useState } from "react";
import { Plus, Pencil, Trash2, Search, X, Upload, FileText, AlertCircle, CheckCircle2, Download } from "lucide-react";
import { api, Product, Category } from "@/lib/api";
import { formatCurrency, cn } from "@/lib/utils";

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  mrp: string;
  unit: string;
  categoryId: string;
  imageUrl: string;
  inStock: boolean;
  tag: string;
  active: boolean;
}

const defaultForm: ProductFormData = {
  name: "", description: "", price: "", mrp: "", unit: "", categoryId: "", imageUrl: "", inStock: true, tag: "", active: true,
};

function ProductModal({ product, categories, onClose, onSave }: {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: (data: Partial<Product>) => Promise<void>;
}) {
  const [form, setForm] = useState<ProductFormData>(
    product ? {
      name: product.name,
      description: product.description ?? "",
      price: product.price,
      mrp: product.mrp,
      unit: product.unit,
      categoryId: String(product.categoryId),
      imageUrl: product.imageUrl ?? "",
      inStock: product.inStock,
      tag: product.tag ?? "",
      active: product.active,
    } : defaultForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({
        ...form,
        price: form.price,
        mrp: form.mrp,
        categoryId: Number(form.categoryId),
      });
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl border">
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-card z-10">
          <div>
            <h2 className="font-bold text-lg">{product ? "Edit Product" : "Add New Product"}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{product ? "Update product details" : "Fill in the product information"}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-xl p-3 border border-destructive/20">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* Image preview */}
          {form.imageUrl && (
            <div className="flex justify-center">
              <img src={form.imageUrl} alt="" className="w-24 h-24 rounded-xl object-cover border" />
            </div>
          )}

          <div>
            <label className="text-sm font-semibold block mb-1.5">Product Name *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Fresh Bananas"
              className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-semibold block mb-1.5">Price (₹) *</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="49" className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" required />
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1.5">MRP (₹) *</label>
              <input type="number" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                placeholder="59" className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-semibold block mb-1.5">Unit *</label>
              <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="e.g. 1 kg, 500g" className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" required />
            </div>
            <div>
              <label className="text-sm font-semibold block mb-1.5">Category *</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" required>
                <option value="">Select…</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1.5">Image URL</label>
            <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://..." className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-semibold block mb-1.5">Tag</label>
              <select value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })}
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background">
                <option value="">None</option>
                <option value="bestseller">Bestseller</option>
                <option value="offer">Offer</option>
                <option value="new">New</option>
              </select>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <label className="flex items-center gap-2.5 text-sm cursor-pointer pt-5">
                <input type="checkbox" checked={form.inStock} onChange={(e) => setForm({ ...form, inStock: e.target.checked })} className="accent-primary w-4 h-4" />
                <span className="font-medium">In Stock</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-primary w-4 h-4" />
                <span className="font-medium">Active</span>
              </label>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3} placeholder="Brief product description..."
              className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none bg-background" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border rounded-xl py-3 text-sm font-semibold hover:bg-muted transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-60">
              {saving ? "Saving…" : product ? "Update Product" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CsvImportModal({ categories, onClose, onImportDone }: {
  categories: Category[];
  onClose: () => void;
  onImportDone: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  const [results, setResults] = useState<{ success: number; failed: number } | null>(null);
  const [parseError, setParseError] = useState("");

  const parseCsv = (text: string) => {
    const lines = text.trim().split("\n").filter(Boolean);
    if (lines.length < 2) { setParseError("CSV must have a header row and at least one data row."); return; }
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/"/g, ""));
    const required = ["name", "price", "mrp", "unit", "categoryid"];
    const missing = required.filter((r) => !headers.includes(r));
    if (missing.length) { setParseError(`Missing required columns: ${missing.join(", ")}`); return; }
    const parsed = lines.slice(1).map((line) => {
      const vals = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
      const obj: any = {};
      headers.forEach((h, i) => { obj[h] = vals[i] ?? ""; });
      return obj;
    });
    setParseError("");
    setRows(parsed);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => parseCsv(ev.target?.result as string);
    reader.readAsText(file);
  };

  const handleImport = async () => {
    setImporting(true);
    let success = 0, failed = 0;
    for (const row of rows) {
      try {
        await api.createProduct({
          name: row.name,
          price: row.price,
          mrp: row.mrp,
          unit: row.unit,
          categoryId: Number(row.categoryid || row.category_id),
          imageUrl: row.imageurl || row.image_url || row.image || "",
          description: row.description || "",
          tag: row.tag || "",
          inStock: row.instock !== "false" && row.in_stock !== "false",
          active: row.active !== "false",
        });
        success++;
      } catch {
        failed++;
      }
    }
    setResults({ success, failed });
    setImporting(false);
    onImportDone();
  };

  const sampleCsv = `name,price,mrp,unit,categoryId,imageUrl,description,tag
Fresh Bananas,49,59,1 dozen,1,https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400,Fresh ripe bananas,bestseller
Alphonso Mangoes,299,350,6 pieces,1,https://images.unsplash.com/photo-1553279768-865429fa0078?w=400,Premium Alphonso mangoes,offer`;

  const downloadSample = () => {
    const blob = new Blob([sampleCsv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "sample_products.csv";
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center">
              <Upload size={18} className="text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Import Products via CSV</h2>
              <p className="text-xs text-muted-foreground">Bulk upload products from a CSV file</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors"><X size={18} /></button>
        </div>

        <div className="p-6 space-y-5">
          {/* Format guide */}
          <div className="bg-muted/50 rounded-xl p-4 border">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold flex items-center gap-2">
                <FileText size={15} />
                Required CSV Format
              </p>
              <button onClick={downloadSample}
                className="flex items-center gap-1.5 text-xs text-primary hover:underline font-medium">
                <Download size={13} />
                Download sample
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="text-xs w-full">
                <thead>
                  <tr className="border-b">
                    {["Column", "Required", "Description"].map((h) => (
                      <th key={h} className="text-left py-1.5 px-2 text-muted-foreground font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {[
                    ["name", "Yes", "Product name"],
                    ["price", "Yes", "Selling price (number)"],
                    ["mrp", "Yes", "Original price (number)"],
                    ["unit", "Yes", "e.g. 1 kg, 500g, 6 pieces"],
                    ["categoryId", "Yes", "Category ID (number)"],
                    ["imageUrl", "No", "Product image URL"],
                    ["description", "No", "Product description"],
                    ["tag", "No", "bestseller / offer / new"],
                    ["inStock", "No", "true / false (default: true)"],
                    ["active", "No", "true / false (default: true)"],
                  ].map(([col, req, desc]) => (
                    <tr key={col}>
                      <td className="py-1.5 px-2 font-mono text-primary font-medium">{col}</td>
                      <td className="py-1.5 px-2">
                        <span className={cn("px-1.5 py-0.5 rounded text-xs font-medium", req === "Yes" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600")}>
                          {req}
                        </span>
                      </td>
                      <td className="py-1.5 px-2 text-muted-foreground">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Category reference */}
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Available Categories:</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                  <span key={c.id} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                    ID {c.id}: {c.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* File drop area */}
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-primary/30 rounded-xl p-8 text-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-colors"
          >
            <Upload size={32} className="mx-auto text-primary/40 mb-3" />
            <p className="font-semibold">Click to select CSV file</p>
            <p className="text-sm text-muted-foreground mt-1">Supports .csv files only</p>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
          </div>

          {parseError && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-xl p-3 border border-destructive/20">
              <AlertCircle size={15} />
              {parseError}
            </div>
          )}

          {results && (
            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4">
              <CheckCircle2 size={18} />
              <div>
                <p className="font-semibold">Import complete!</p>
                <p className="text-sm">{results.success} products added successfully{results.failed > 0 ? `, ${results.failed} failed` : ""}.</p>
              </div>
            </div>
          )}

          {rows.length > 0 && !results && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold">{rows.length} products ready to import</p>
                <button onClick={() => { setRows([]); setParseError(""); }} className="text-xs text-muted-foreground hover:text-destructive">
                  Clear
                </button>
              </div>
              <div className="border rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-muted sticky top-0">
                    <tr>
                      {["#", "Name", "Price", "MRP", "Unit"].map((h) => (
                        <th key={h} className="text-left px-3 py-2 font-semibold text-muted-foreground">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {rows.map((row, i) => (
                      <tr key={i} className="hover:bg-muted/30">
                        <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                        <td className="px-3 py-2 font-medium">{row.name}</td>
                        <td className="px-3 py-2 text-primary">₹{row.price}</td>
                        <td className="px-3 py-2 text-muted-foreground line-through">₹{row.mrp}</td>
                        <td className="px-3 py-2 text-muted-foreground">{row.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 border rounded-xl py-3 text-sm font-semibold hover:bg-muted transition-colors">
              {results ? "Close" : "Cancel"}
            </button>
            {rows.length > 0 && !results && (
              <button
                onClick={handleImport}
                disabled={importing}
                className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {importing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Importing…
                  </>
                ) : (
                  <>
                    <Upload size={15} />
                    Import {rows.length} Products
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [modalProduct, setModalProduct] = useState<Product | null | undefined>(undefined);
  const [showCsvModal, setShowCsvModal] = useState(false);

  const loadData = async () => {
    const [p, c] = await Promise.all([api.getProducts(), api.getCategories()]);
    setProducts(p);
    setCategories(c);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async (data: Partial<Product>) => {
    if (modalProduct) {
      await api.updateProduct(modalProduct.id, data);
    } else {
      await api.createProduct(data);
    }
    await loadData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await api.deleteProduct(id);
    setProducts((p) => p.filter((pr) => pr.id !== id));
  };

  const getCategoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? "-";

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "all" || String(p.categoryId) === categoryFilter;
    const matchTag = tagFilter === "all" || (p.tag ?? "") === tagFilter;
    return matchSearch && matchCat && matchTag;
  });

  const inStockCount = products.filter((p) => p.inStock).length;
  const outOfStockCount = products.filter((p) => !p.inStock).length;

  if (loading) return (
    <div className="space-y-4">
      <div className="h-8 w-48 bg-muted rounded animate-pulse" />
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{products.length} products in catalogue</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCsvModal(true)}
            className="flex items-center gap-2 border border-primary/30 text-primary bg-primary/5 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary/10 transition-colors">
            <Upload size={16} /> Import CSV
          </button>
          <button onClick={() => setModalProduct(null)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm">
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Stats mini-cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total", value: products.length, color: "text-foreground", bg: "bg-card" },
          { label: "In Stock", value: inStockCount, color: "text-emerald-700", bg: "bg-emerald-50" },
          { label: "Out of Stock", value: outOfStockCount, color: "text-red-700", bg: "bg-red-50" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-xl border p-3 text-center", s.bg)}>
            <p className={cn("text-2xl font-bold", s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full border rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card"
          />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
          className="border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card min-w-32">
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}
          className="border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card min-w-28">
          <option value="all">All Tags</option>
          <option value="bestseller">Bestseller</option>
          <option value="offer">Offer</option>
          <option value="new">New</option>
          <option value="">No Tag</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-card border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 border-b">
              <tr>
                {["Product", "Category", "Price", "MRP", "Unit", "Tag", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    <Package size={36} className="mx-auto mb-3 opacity-30" />
                    <p>No products found</p>
                  </td>
                </tr>
              ) : filtered.map((p) => (
                <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt="" className="w-10 h-10 rounded-xl object-cover bg-muted flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                          <Package size={16} className="text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-xs text-muted-foreground"># {p.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-sm">{getCategoryName(p.categoryId)}</td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-primary">{formatCurrency(p.price)}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground line-through text-xs">{formatCurrency(p.mrp)}</td>
                  <td className="px-4 py-3 text-muted-foreground text-sm">{p.unit}</td>
                  <td className="px-4 py-3">
                    {p.tag ? (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-semibold capitalize">{p.tag}</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5 flex-wrap">
                      <span className={cn("text-xs px-2 py-1 rounded-full font-semibold", p.inStock ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>
                        {p.inStock ? "In Stock" : "Out"}
                      </span>
                      <span className={cn("text-xs px-2 py-1 rounded-full font-semibold", p.active ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700")}>
                        {p.active ? "Live" : "Hidden"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setModalProduct(p)}
                        className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(p.id)}
                        className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors text-muted-foreground hover:text-destructive">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalProduct !== undefined && (
        <ProductModal
          product={modalProduct}
          categories={categories}
          onClose={() => setModalProduct(undefined)}
          onSave={handleSave}
        />
      )}

      {showCsvModal && (
        <CsvImportModal
          categories={categories}
          onClose={() => setShowCsvModal(false)}
          onImportDone={async () => { await loadData(); }}
        />
      )}
    </div>
  );
}
