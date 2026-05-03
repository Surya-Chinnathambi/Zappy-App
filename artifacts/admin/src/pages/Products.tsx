import { useEffect, useRef, useState } from "react";
import {
  Plus, Pencil, Trash2, Search, X, Upload, FileText, AlertCircle,
  CheckCircle2, Download, Package, Copy, Eye, EyeOff, Zap, ImageIcon,
  ChevronDown, ToggleLeft, ToggleRight, Filter,
} from "lucide-react";
import { api, Product, Category } from "@/lib/api";
import { formatCurrency, cn } from "@/lib/utils";

/* ─── Quick-fill templates ─── */
interface Template {
  name: string; price: string; mrp: string; unit: string;
  categoryId: string; tag: string; description: string; imageUrl: string;
}

const QUICK_TEMPLATES: { label: string; items: Template[] }[] = [
  {
    label: "🥬 Vegetables",
    items: [
      { name: "Tomatoes", price: "39", mrp: "49", unit: "500 g", categoryId: "6", tag: "bestseller", description: "Fresh red tomatoes", imageUrl: "https://images.unsplash.com/photo-1546094096-0df4bcaad9b7?w=400&q=80" },
      { name: "Potatoes", price: "35", mrp: "45", unit: "1 kg", categoryId: "6", tag: "", description: "Farm fresh potatoes", imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80" },
      { name: "Onions", price: "29", mrp: "39", unit: "1 kg", categoryId: "6", tag: "", description: "Red onions", imageUrl: "https://images.unsplash.com/photo-1580201092675-a0a6a6cafbb1?w=400&q=80" },
      { name: "Carrots", price: "39", mrp: "49", unit: "500 g", categoryId: "6", tag: "", description: "Crunchy carrots", imageUrl: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80" },
      { name: "Spinach", price: "25", mrp: "35", unit: "250 g", categoryId: "6", tag: "", description: "Fresh spinach", imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80" },
      { name: "Capsicum", price: "49", mrp: "59", unit: "3 pieces", categoryId: "6", tag: "", description: "Mixed capsicum", imageUrl: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80" },
    ],
  },
  {
    label: "🍎 Fruits",
    items: [
      { name: "Bananas", price: "49", mrp: "59", unit: "1 dozen", categoryId: "1", tag: "bestseller", description: "Fresh ripe bananas", imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80" },
      { name: "Apples", price: "149", mrp: "179", unit: "1 kg", categoryId: "1", tag: "", description: "Red apples", imageUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&q=80" },
      { name: "Oranges", price: "79", mrp: "99", unit: "1 kg", categoryId: "1", tag: "", description: "Juicy oranges", imageUrl: "https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=400&q=80" },
      { name: "Mangoes", price: "299", mrp: "350", unit: "6 pieces", categoryId: "1", tag: "offer", description: "Alphonso mangoes", imageUrl: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80" },
      { name: "Grapes", price: "129", mrp: "159", unit: "500 g", categoryId: "1", tag: "", description: "Seedless grapes", imageUrl: "https://images.unsplash.com/photo-1423483641154-5411ec9c0ddf?w=400&q=80" },
      { name: "Pomegranate", price: "149", mrp: "179", unit: "500 g", categoryId: "1", tag: "", description: "Ruby pomegranate", imageUrl: "https://images.unsplash.com/photo-1621236378699-8597faf6a176?w=400&q=80" },
    ],
  },
  {
    label: "🥛 Dairy",
    items: [
      { name: "Full Cream Milk", price: "62", mrp: "68", unit: "1 litre", categoryId: "2", tag: "bestseller", description: "Farm fresh milk", imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80" },
      { name: "Farm Eggs", price: "84", mrp: "95", unit: "12 pieces", categoryId: "2", tag: "bestseller", description: "Fresh farm eggs", imageUrl: "https://images.unsplash.com/photo-1598965675045-45c5e72c7d05?w=400&q=80" },
      { name: "Amul Butter", price: "58", mrp: "65", unit: "100 g", categoryId: "2", tag: "", description: "Salted butter", imageUrl: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80" },
      { name: "Amul Curd", price: "29", mrp: "35", unit: "400 g", categoryId: "2", tag: "", description: "Fresh thick curd", imageUrl: "https://images.unsplash.com/photo-1542528180-1c2803fa048c?w=400&q=80" },
      { name: "Amul Paneer", price: "89", mrp: "110", unit: "200 g", categoryId: "2", tag: "", description: "Soft fresh paneer", imageUrl: "https://images.unsplash.com/photo-1571167530149-c1105da4c2b9?w=400&q=80" },
      { name: "Amul Ghee", price: "349", mrp: "420", unit: "500 ml", categoryId: "2", tag: "", description: "Pure cow ghee", imageUrl: "https://images.unsplash.com/photo-1631209121750-a9f656d8e57a?w=400&q=80" },
    ],
  },
  {
    label: "🍟 Snacks",
    items: [
      { name: "Lay's Classic Salted", price: "20", mrp: "20", unit: "73 g", categoryId: "3", tag: "bestseller", description: "Classic potato chips", imageUrl: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80" },
      { name: "Maggi Noodles", price: "14", mrp: "14", unit: "70 g", categoryId: "3", tag: "bestseller", description: "2-minute noodles", imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80" },
      { name: "Parle-G Biscuits", price: "10", mrp: "10", unit: "100 g", categoryId: "3", tag: "", description: "Glucose biscuits", imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=80" },
      { name: "Coca-Cola", price: "40", mrp: "40", unit: "750 ml", categoryId: "3", tag: "", description: "Classic cola", imageUrl: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80" },
      { name: "Nescafé Coffee", price: "179", mrp: "220", unit: "50 g", categoryId: "3", tag: "", description: "Instant coffee", imageUrl: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&q=80" },
      { name: "Lipton Green Tea", price: "199", mrp: "250", unit: "25 bags", categoryId: "3", tag: "offer", description: "Natural green tea", imageUrl: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80" },
    ],
  },
  {
    label: "🧴 Personal Care",
    items: [
      { name: "Dove Shampoo", price: "179", mrp: "220", unit: "340 ml", categoryId: "4", tag: "", description: "Nourishing shampoo", imageUrl: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&q=80" },
      { name: "Colgate Toothpaste", price: "89", mrp: "105", unit: "150 g", categoryId: "4", tag: "bestseller", description: "Strong teeth whitening paste", imageUrl: "https://images.unsplash.com/photo-1559599101-f09722fb4948?w=400&q=80" },
      { name: "Dettol Hand Wash", price: "85", mrp: "99", unit: "200 ml", categoryId: "4", tag: "", description: "Antibacterial hand wash", imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80" },
      { name: "Vaseline Lotion", price: "199", mrp: "249", unit: "400 ml", categoryId: "4", tag: "", description: "Deep moisturising lotion", imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80" },
      { name: "Fogg Deo", price: "179", mrp: "225", unit: "120 ml", categoryId: "4", tag: "offer", description: "Long-lasting deodorant", imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4b4def?w=400&q=80" },
      { name: "Gillette Razor", price: "199", mrp: "249", unit: "1 razor", categoryId: "4", tag: "", description: "Precision 3-blade razor", imageUrl: "https://images.unsplash.com/photo-1503380784-bcb7f4d46e2e?w=400&q=80" },
    ],
  },
  {
    label: "🧹 Cleaning",
    items: [
      { name: "Vim Dishwash Liquid", price: "85", mrp: "99", unit: "500 ml", categoryId: "5", tag: "bestseller", description: "Powerful dishwash gel", imageUrl: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80" },
      { name: "Harpic Toilet Cleaner", price: "89", mrp: "110", unit: "500 ml", categoryId: "5", tag: "", description: "Powerful toilet cleaner", imageUrl: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80" },
      { name: "Surf Excel Detergent", price: "169", mrp: "199", unit: "500 g", categoryId: "5", tag: "", description: "Tough stain remover", imageUrl: "https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?w=400&q=80" },
      { name: "Lizol Floor Cleaner", price: "149", mrp: "180", unit: "975 ml", categoryId: "5", tag: "offer", description: "Disinfectant floor cleaner", imageUrl: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80" },
      { name: "Colin Glass Cleaner", price: "119", mrp: "145", unit: "500 ml", categoryId: "5", tag: "", description: "Streak-free glass cleaner", imageUrl: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80" },
      { name: "Scotch-Brite Scrubber", price: "49", mrp: "65", unit: "Pack of 2", categoryId: "5", tag: "", description: "Heavy-duty scrubber", imageUrl: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80" },
    ],
  },
];

/* ─── Image suggestions by keyword ─── */
const IMAGE_SUGGESTIONS: { keyword: string; urls: string[] }[] = [
  { keyword: "banana", urls: ["https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80", "https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=400&q=80"] },
  { keyword: "apple", urls: ["https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&q=80", "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400&q=80"] },
  { keyword: "mango", urls: ["https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80", "https://images.unsplash.com/photo-1591073113125-e46713c829ed?w=400&q=80"] },
  { keyword: "orange", urls: ["https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=400&q=80", "https://images.unsplash.com/photo-1547514701-42782101795e?w=400&q=80"] },
  { keyword: "tomato", urls: ["https://images.unsplash.com/photo-1546094096-0df4bcaad9b7?w=400&q=80", "https://images.unsplash.com/photo-1607305387299-a3d9611cd469?w=400&q=80"] },
  { keyword: "potato", urls: ["https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80", "https://images.unsplash.com/photo-1508313880080-c4bef0730395?w=400&q=80"] },
  { keyword: "milk", urls: ["https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80", "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80"] },
  { keyword: "egg", urls: ["https://images.unsplash.com/photo-1598965675045-45c5e72c7d05?w=400&q=80", "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=400&q=80"] },
  { keyword: "bread", urls: ["https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80", "https://images.unsplash.com/photo-1549931319-a545dcf3bc7c?w=400&q=80"] },
  { keyword: "rice", urls: ["https://images.unsplash.com/photo-1536304993881-ff86d42f2a6f?w=400&q=80", "https://images.unsplash.com/photo-1568254183919-78a4f43a2877?w=400&q=80"] },
  { keyword: "shampoo", urls: ["https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&q=80", "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80"] },
  { keyword: "soap", urls: ["https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&q=80", "https://images.unsplash.com/photo-1527939663-2c2edb7a93b6?w=400&q=80"] },
  { keyword: "coffee", urls: ["https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&q=80", "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80"] },
  { keyword: "tea", urls: ["https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80", "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&q=80"] },
  { keyword: "juice", urls: ["https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&q=80", "https://images.unsplash.com/photo-1570696516188-ade861b84a49?w=400&q=80"] },
  { keyword: "chip", urls: ["https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80", "https://images.unsplash.com/photo-1558558720-6d6e6c8ebddf?w=400&q=80"] },
  { keyword: "biscuit", urls: ["https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=80"] },
  { keyword: "noodle", urls: ["https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80"] },
  { keyword: "paneer", urls: ["https://images.unsplash.com/photo-1571167530149-c1105da4c2b9?w=400&q=80"] },
  { keyword: "spinach", urls: ["https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80"] },
  { keyword: "carrot", urls: ["https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80"] },
  { keyword: "grape", urls: ["https://images.unsplash.com/photo-1423483641154-5411ec9c0ddf?w=400&q=80"] },
  { keyword: "strawberry", urls: ["https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80"] },
  { keyword: "mushroom", urls: ["https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80"] },
  { keyword: "broccoli", urls: ["https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&q=80"] },
  { keyword: "cauliflower", urls: ["https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400&q=80"] },
  { keyword: "cucumber", urls: ["https://images.unsplash.com/photo-1568584711271-6c929fb49b60?w=400&q=80"] },
  { keyword: "ghee", urls: ["https://images.unsplash.com/photo-1631209121750-a9f656d8e57a?w=400&q=80"] },
  { keyword: "butter", urls: ["https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80"] },
  { keyword: "oat", urls: ["https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400&q=80"] },
];

function getImageSuggestions(name: string): string[] {
  if (!name.trim()) return [];
  const lower = name.toLowerCase();
  const found: string[] = [];
  for (const { keyword, urls } of IMAGE_SUGGESTIONS) {
    if (lower.includes(keyword)) { found.push(...urls); }
  }
  return [...new Set(found)].slice(0, 4);
}

interface ProductFormData {
  name: string; description: string; price: string; mrp: string;
  unit: string; categoryId: string; imageUrl: string;
  inStock: boolean; tag: string; active: boolean;
}

const defaultForm: ProductFormData = {
  name: "", description: "", price: "", mrp: "", unit: "",
  categoryId: "", imageUrl: "", inStock: true, tag: "", active: true,
};

/* ─────────────── Product Modal ─────────────── */
function ProductModal({ product, categories, onClose, onSave }: {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: (data: Partial<Product>) => Promise<void>;
}) {
  const [tab, setTab] = useState<"form" | "templates">(product ? "form" : "templates");
  const [form, setForm] = useState<ProductFormData>(
    product ? {
      name: product.name, description: product.description ?? "",
      price: product.price, mrp: product.mrp, unit: product.unit,
      categoryId: String(product.categoryId), imageUrl: product.imageUrl ?? "",
      inStock: product.inStock, tag: product.tag ?? "", active: product.active,
    } : defaultForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [templateTab, setTemplateTab] = useState(0);
  const [imgSuggestions, setImgSuggestions] = useState<string[]>([]);
  const [showImgSuggestions, setShowImgSuggestions] = useState(false);

  const applyTemplate = (t: Template) => {
    setForm({ ...form, ...t, inStock: true, active: true });
    setTab("form");
  };

  const handleNameChange = (v: string) => {
    setForm({ ...form, name: v });
    const suggestions = getImageSuggestions(v);
    setImgSuggestions(suggestions);
    if (suggestions.length > 0) setShowImgSuggestions(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      await onSave({ ...form, categoryId: Number(form.categoryId) });
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl w-full max-w-xl max-h-[94vh] overflow-y-auto shadow-2xl border">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-card z-10">
          <div>
            <h2 className="font-bold text-lg">{product ? "Edit Product" : "Add Product"}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {product ? "Update product details" : "Pick a template or fill in manually"}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Tabs (only for add mode) */}
        {!product && (
          <div className="flex border-b px-6 pt-3 gap-1">
            <button
              onClick={() => setTab("templates")}
              className={cn("flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-t-lg -mb-px transition-colors",
                tab === "templates" ? "border-x border-t border-b-card bg-card text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Zap size={14} /> Quick Templates
            </button>
            <button
              onClick={() => setTab("form")}
              className={cn("flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-t-lg -mb-px transition-colors",
                tab === "form" ? "border-x border-t border-b-card bg-card text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <FileText size={14} /> Manual Entry
            </button>
          </div>
        )}

        {/* Templates panel */}
        {tab === "templates" && (
          <div className="p-5 space-y-4">
            <p className="text-sm text-muted-foreground">
              Click any product to instantly pre-fill the form. You can adjust before saving.
            </p>

            {/* Category tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {QUICK_TEMPLATES.map((group, i) => (
                <button
                  key={i}
                  onClick={() => setTemplateTab(i)}
                  className={cn("whitespace-nowrap text-xs px-3 py-1.5 rounded-full font-semibold transition-colors flex-shrink-0",
                    templateTab === i ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {group.label}
                </button>
              ))}
            </div>

            {/* Template grid */}
            <div className="grid grid-cols-2 gap-3">
              {QUICK_TEMPLATES[templateTab].items.map((item, i) => (
                <button
                  key={i}
                  onClick={() => applyTemplate(item)}
                  className="flex items-center gap-3 p-3 rounded-xl border hover:border-primary hover:bg-primary/5 transition-all text-left group"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover bg-muted flex-shrink-0"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm group-hover:text-primary truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">₹{item.price} · {item.unit}</p>
                    {item.tag && (
                      <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-medium capitalize">
                        {item.tag}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="flex-1 border rounded-xl py-2.5 text-sm font-semibold hover:bg-muted transition-colors">
                Cancel
              </button>
              <button onClick={() => setTab("form")} className="flex-1 bg-muted text-foreground rounded-xl py-2.5 text-sm font-semibold hover:bg-muted/70 transition-colors">
                Enter Manually
              </button>
            </div>
          </div>
        )}

        {/* Form panel */}
        {tab === "form" && (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-xl p-3 border border-destructive/20">
                <AlertCircle size={15} /> {error}
              </div>
            )}

            {/* Image preview + suggestions */}
            <div className="space-y-2">
              {form.imageUrl && (
                <div className="flex justify-center">
                  <div className="relative">
                    <img src={form.imageUrl} alt="" className="w-28 h-28 rounded-xl object-cover border shadow-sm" />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, imageUrl: "" })}
                      className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-6 h-6 flex items-center justify-center shadow hover:bg-destructive/80"
                    >
                      <X size={11} />
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-semibold block mb-1.5 flex items-center justify-between">
                  Image URL
                  {imgSuggestions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowImgSuggestions(!showImgSuggestions)}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      <ImageIcon size={11} />
                      {showImgSuggestions ? "Hide" : "Show"} suggestions ({imgSuggestions.length})
                    </button>
                  )}
                </label>
                <input
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
                />
              </div>

              {/* Image suggestion pills */}
              {showImgSuggestions && imgSuggestions.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {imgSuggestions.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { setForm({ ...form, imageUrl: url }); setShowImgSuggestions(false); }}
                      className={cn("rounded-lg overflow-hidden border-2 transition-all aspect-square",
                        form.imageUrl === url ? "border-primary" : "border-transparent hover:border-primary/50"
                      )}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold block mb-1.5">Product Name *</label>
              <input
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Fresh Bananas"
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold block mb-1.5">Price (₹) *</label>
                <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="49" className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" required />
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">MRP (₹) *</label>
                <input type="number" step="0.01" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  placeholder="59" className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold block mb-1.5">Unit *</label>
                <div className="relative">
                  <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="e.g. 1 kg, 500g" className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" required />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-wrap gap-1 max-w-[80px] justify-end">
                    {["1 kg","500g","250g","1 L","6 pcs","12 pcs"].map((u) => (
                      <button key={u} type="button" onClick={() => setForm({ ...form, unit: u })}
                        className="hidden">
                      </button>
                    ))}
                  </div>
                </div>
                {/* Unit presets */}
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {["1 kg","500 g","250 g","1 L","6 pcs","12 pcs","100 g"].map((u) => (
                    <button key={u} type="button" onClick={() => setForm({ ...form, unit: u })}
                      className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded hover:bg-primary/10 hover:text-primary transition-colors">
                      {u}
                    </button>
                  ))}
                </div>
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold block mb-1.5">Tag</label>
                <select value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background">
                  <option value="">None</option>
                  <option value="bestseller">⭐ Bestseller</option>
                  <option value="offer">🏷️ Offer</option>
                  <option value="new">✨ New</option>
                </select>
              </div>
              <div className="flex flex-col gap-3 pt-6">
                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.inStock} onChange={(e) => setForm({ ...form, inStock: e.target.checked })} className="accent-primary w-4 h-4 rounded" />
                  <span className="font-medium">In Stock</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-primary w-4 h-4 rounded" />
                  <span className="font-medium">Active / Visible</span>
                </label>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold block mb-1.5">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2} placeholder="Brief product description..."
                className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none bg-background" />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose}
                className="flex-1 border rounded-xl py-3 text-sm font-semibold hover:bg-muted transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={saving}
                className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving…</> : product ? "Update Product" : "Add Product"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ─────────────── CSV Import Modal ─────────────── */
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
    if (missing.length) { setParseError(`Missing columns: ${missing.join(", ")}`); return; }
    const parsed = lines.slice(1).map((line) => {
      const vals = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
      const obj: any = {};
      headers.forEach((h, i) => { obj[h] = vals[i] ?? ""; });
      return obj;
    });
    setParseError(""); setRows(parsed);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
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
          name: row.name, price: row.price, mrp: row.mrp, unit: row.unit,
          categoryId: Number(row.categoryid || row.category_id),
          imageUrl: row.imageurl || row.image_url || "",
          description: row.description || "",
          tag: row.tag || "",
          inStock: row.instock !== "false",
          active: row.active !== "false",
        });
        success++;
      } catch { failed++; }
    }
    setResults({ success, failed }); setImporting(false); onImportDone();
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
              <h2 className="font-bold text-lg">Import via CSV</h2>
              <p className="text-xs text-muted-foreground">Bulk upload products from a CSV file</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors"><X size={18} /></button>
        </div>

        <div className="p-6 space-y-5">
          <div className="bg-muted/50 rounded-xl p-4 border">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold flex items-center gap-2"><FileText size={15} />Required CSV Format</p>
              <button onClick={downloadSample} className="flex items-center gap-1.5 text-xs text-primary hover:underline font-medium">
                <Download size={13} /> Download sample
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="text-xs w-full">
                <thead><tr className="border-b">{["Column","Required","Description"].map((h) => <th key={h} className="text-left py-1.5 px-2 text-muted-foreground font-semibold">{h}</th>)}</tr></thead>
                <tbody className="divide-y">
                  {[["name","Yes","Product name"],["price","Yes","Selling price (number)"],["mrp","Yes","Original price (number)"],["unit","Yes","e.g. 1 kg, 500g"],["categoryId","Yes","Category ID"],["imageUrl","No","Image URL"],["description","No","Description"],["tag","No","bestseller/offer/new"]].map(([col, req, desc]) => (
                    <tr key={col}>
                      <td className="py-1.5 px-2 font-mono text-primary font-medium">{col}</td>
                      <td className="py-1.5 px-2"><span className={cn("px-1.5 py-0.5 rounded text-xs font-medium", req === "Yes" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600")}>{req}</span></td>
                      <td className="py-1.5 px-2 text-muted-foreground">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Available Categories:</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => <span key={c.id} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">ID {c.id}: {c.name}</span>)}
              </div>
            </div>
          </div>

          <div onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-primary/30 rounded-xl p-8 text-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-colors">
            <Upload size={32} className="mx-auto text-primary/40 mb-3" />
            <p className="font-semibold">Click to select CSV file</p>
            <p className="text-sm text-muted-foreground mt-1">Supports .csv files only</p>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
          </div>

          {parseError && <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-xl p-3 border border-destructive/20"><AlertCircle size={15} />{parseError}</div>}
          {results && <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4"><CheckCircle2 size={18} /><div><p className="font-semibold">Import complete!</p><p className="text-sm">{results.success} products added{results.failed > 0 ? `, ${results.failed} failed` : ""}.</p></div></div>}

          {rows.length > 0 && !results && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold">{rows.length} products ready</p>
                <button onClick={() => { setRows([]); setParseError(""); }} className="text-xs text-muted-foreground hover:text-destructive">Clear</button>
              </div>
              <div className="border rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-muted sticky top-0"><tr>{["#","Name","Price","MRP","Unit"].map((h) => <th key={h} className="text-left px-3 py-2 font-semibold text-muted-foreground">{h}</th>)}</tr></thead>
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
            <button onClick={onClose} className="flex-1 border rounded-xl py-3 text-sm font-semibold hover:bg-muted transition-colors">{results ? "Close" : "Cancel"}</button>
            {rows.length > 0 && !results && (
              <button onClick={handleImport} disabled={importing}
                className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                {importing ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Importing…</> : <><Upload size={15} />Import {rows.length} Products</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Main Products Page ─────────────── */
export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [modalProduct, setModalProduct] = useState<Product | null | undefined>(undefined);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const loadData = async () => {
    const [p, c] = await Promise.all([api.getProducts(), api.getCategories()]);
    setProducts(p); setCategories(c); setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSave = async (data: Partial<Product>) => {
    if (modalProduct) { await api.updateProduct(modalProduct.id, data); }
    else { await api.createProduct(data); }
    await loadData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await api.deleteProduct(id);
    setProducts((p) => p.filter((pr) => pr.id !== id));
  };

  const handleDuplicate = async (product: Product) => {
    await api.createProduct({
      name: `${product.name} (Copy)`, description: product.description,
      price: product.price, mrp: product.mrp, unit: product.unit,
      categoryId: product.categoryId, imageUrl: product.imageUrl,
      tag: product.tag, inStock: true, active: false,
    });
    await loadData();
  };

  const toggleStock = async (product: Product) => {
    setTogglingId(product.id);
    await api.updateProduct(product.id, { inStock: !product.inStock });
    setProducts((prev) => prev.map((p) => p.id === product.id ? { ...p, inStock: !p.inStock } : p));
    setTogglingId(null);
  };

  const toggleActive = async (product: Product) => {
    setTogglingId(product.id);
    await api.updateProduct(product.id, { active: !product.active });
    setProducts((prev) => prev.map((p) => p.id === product.id ? { ...p, active: !p.active } : p));
    setTogglingId(null);
  };

  const getCategoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? "-";

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.description ?? "").toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "all" || String(p.categoryId) === categoryFilter;
    const matchTag = tagFilter === "all" || (p.tag ?? "") === tagFilter;
    const matchStock = stockFilter === "all" || (stockFilter === "in" ? p.inStock : !p.inStock);
    return matchSearch && matchCat && matchTag && matchStock;
  });

  const inStockCount = products.filter((p) => p.inStock).length;
  const outOfStockCount = products.filter((p) => !p.inStock).length;
  const bestsellerCount = products.filter((p) => p.tag === "bestseller").length;
  const offerCount = products.filter((p) => p.tag === "offer").length;

  if (loading) return (
    <div className="space-y-4">
      <div className="h-8 w-48 bg-muted rounded animate-pulse" />
      <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />)}</div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{products.length} products · {inStockCount} in stock</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCsvModal(true)}
            className="flex items-center gap-2 border border-primary/30 text-primary bg-primary/5 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary/10 transition-colors">
            <Upload size={16} /> CSV Import
          </button>
          <button onClick={() => setModalProduct(null)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm">
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Products", value: products.length, color: "text-foreground", icon: Package, bg: "bg-card" },
          { label: "In Stock", value: inStockCount, color: "text-emerald-700", icon: CheckCircle2, bg: "bg-emerald-50" },
          { label: "Bestsellers", value: bestsellerCount, color: "text-amber-700", icon: Zap, bg: "bg-amber-50" },
          { label: "Out of Stock", value: outOfStockCount, color: "text-red-700", icon: AlertCircle, bg: "bg-red-50" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-xl border p-4 flex items-center gap-3", s.bg)}>
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", s.bg === "bg-card" ? "bg-muted" : s.bg)}>
              <s.icon size={18} className={s.color} />
            </div>
            <div>
              <p className={cn("text-2xl font-bold leading-none", s.color)}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters + view toggle */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products by name or description…"
            className="w-full border rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card" />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
          className="border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card min-w-[140px]">
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}
          className="border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card min-w-[110px]">
          <option value="all">All Tags</option>
          <option value="bestseller">Bestseller</option>
          <option value="offer">Offer</option>
          <option value="new">New</option>
          <option value="">No Tag</option>
        </select>
        <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}
          className="border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card min-w-[110px]">
          <option value="all">All Stock</option>
          <option value="in">In Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        <div className="flex border rounded-xl overflow-hidden">
          <button onClick={() => setViewMode("table")} className={cn("p-2.5 transition-colors", viewMode === "table" ? "bg-primary text-white" : "bg-card text-muted-foreground hover:bg-muted")}>
            <Filter size={16} />
          </button>
          <button onClick={() => setViewMode("grid")} className={cn("p-2.5 transition-colors", viewMode === "grid" ? "bg-primary text-white" : "bg-card text-muted-foreground hover:bg-muted")}>
            <ImageIcon size={16} />
          </button>
        </div>
      </div>

      {/* Results count */}
      {(search || categoryFilter !== "all" || tagFilter !== "all" || stockFilter !== "all") && (
        <p className="text-sm text-muted-foreground">Showing {filtered.length} of {products.length} products</p>
      )}

      {/* Grid view */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filtered.length === 0 ? (
            <div className="col-span-5 py-16 text-center text-muted-foreground">
              <Package size={40} className="mx-auto mb-3 opacity-30" />
              <p>No products found</p>
            </div>
          ) : filtered.map((p) => (
            <div key={p.id} className={cn("bg-card border rounded-2xl overflow-hidden group transition-all hover:shadow-md", !p.active && "opacity-60")}>
              <div className="aspect-square bg-muted relative overflow-hidden">
                {p.imageUrl
                  ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  : <div className="w-full h-full flex items-center justify-center"><Package size={32} className="text-muted-foreground/40" /></div>
                }
                {p.tag && (
                  <span className={cn("absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full font-bold",
                    p.tag === "bestseller" ? "bg-amber-400 text-amber-900" :
                    p.tag === "offer" ? "bg-red-500 text-white" : "bg-blue-500 text-white"
                  )}>
                    {p.tag === "bestseller" ? "★ BEST" : p.tag === "offer" ? "OFFER" : "NEW"}
                  </span>
                )}
                {/* Hover actions */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button onClick={() => setModalProduct(p)} className="p-2 bg-white rounded-lg hover:bg-primary hover:text-white transition-colors">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => handleDuplicate(p)} className="p-2 bg-white rounded-lg hover:bg-blue-500 hover:text-white transition-colors">
                    <Copy size={14} />
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="p-2 bg-white rounded-lg hover:bg-red-500 hover:text-white transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <p className="font-semibold text-sm truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.unit}</p>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <span className="text-sm font-bold text-primary">₹{p.price}</span>
                    <span className="text-xs text-muted-foreground line-through ml-1">₹{p.mrp}</span>
                  </div>
                  <button
                    onClick={() => toggleStock(p)}
                    disabled={togglingId === p.id}
                    className={cn("text-xs px-2 py-0.5 rounded-full font-semibold transition-colors",
                      p.inStock ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : "bg-red-100 text-red-700 hover:bg-red-200"
                    )}
                  >
                    {togglingId === p.id ? "…" : p.inStock ? "In Stock" : "Out"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table view */}
      {viewMode === "table" && (
        <div className="bg-card border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 border-b">
                <tr>
                  {["Product", "Category", "Price", "Unit", "Tag", "Stock", "Visibility", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3.5 text-xs font-bold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-16 text-center text-muted-foreground">
                      <Package size={36} className="mx-auto mb-3 opacity-30" />
                      <p>No products found</p>
                    </td>
                  </tr>
                ) : filtered.map((p) => (
                  <tr key={p.id} className={cn("hover:bg-muted/20 transition-colors", !p.active && "opacity-60")}>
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
                          <p className="text-xs text-muted-foreground">#{p.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-sm">{getCategoryName(p.categoryId)}</td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-primary">{formatCurrency(p.price)}</span>
                      <span className="text-xs text-muted-foreground line-through ml-1">{formatCurrency(p.mrp)}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-sm">{p.unit}</td>
                    <td className="px-4 py-3">
                      {p.tag ? (
                        <span className={cn("text-xs px-2.5 py-1 rounded-full font-semibold capitalize",
                          p.tag === "bestseller" ? "bg-amber-100 text-amber-700" :
                          p.tag === "offer" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                        )}>{p.tag}</span>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    {/* Inline stock toggle */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStock(p)}
                        disabled={togglingId === p.id}
                        className={cn("flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-semibold transition-all",
                          p.inStock ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : "bg-red-100 text-red-700 hover:bg-red-200"
                        )}
                      >
                        {togglingId === p.id ? <div className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" /> :
                          p.inStock ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                        {p.inStock ? "In Stock" : "Out"}
                      </button>
                    </td>
                    {/* Inline visibility toggle */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleActive(p)}
                        disabled={togglingId === p.id}
                        className={cn("flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-semibold transition-all",
                          p.active ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        )}
                      >
                        {p.active ? <Eye size={13} /> : <EyeOff size={13} />}
                        {p.active ? "Live" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setModalProduct(p)} title="Edit"
                          className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleDuplicate(p)} title="Duplicate"
                          className="p-1.5 hover:bg-blue-100 rounded-lg transition-colors text-muted-foreground hover:text-blue-600">
                          <Copy size={15} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} title="Delete"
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
      )}

      {modalProduct !== undefined && (
        <ProductModal product={modalProduct} categories={categories} onClose={() => setModalProduct(undefined)} onSave={handleSave} />
      )}
      {showCsvModal && (
        <CsvImportModal categories={categories} onClose={() => setShowCsvModal(false)} onImportDone={loadData} />
      )}
    </div>
  );
}
