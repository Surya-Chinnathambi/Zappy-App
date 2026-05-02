import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Megaphone, Eye, EyeOff, LayoutGrid, Rows } from "lucide-react";
import { api, Ad } from "@/lib/api";
import { cn } from "@/lib/utils";

const TEMPLATES = [
  { name: "Fresh Deals", bg: "#0C831F", accent: "#0A6B1A", emoji: "🥬", tag: "LIMITED OFFER", title: "Fresh Deals", subtitle: "Farm-fresh groceries at your door", cta: "Shop Now", type: "banner" },
  { name: "Weekend Sale", bg: "#7C3AED", accent: "#5B21B6", emoji: "🎉", tag: "WEEKEND ONLY", title: "Weekend Sale", subtitle: "Up to 40% off on selected items", cta: "Grab Now", type: "banner" },
  { name: "Free Delivery", bg: "#0369A1", accent: "#075985", emoji: "🚀", tag: "TODAY ONLY", title: "Free Delivery", subtitle: "Zero delivery fee on all orders", cta: "Order Now", type: "banner" },
  { name: "Flash Sale", bg: "#DC2626", accent: "#B91C1C", emoji: "⚡", tag: "FLASH SALE", title: "Flash Sale", subtitle: "Hurry! Deals expire in 2 hours", cta: "Buy Now", type: "banner" },
  { name: "New Arrivals", bg: "#0D9488", accent: "#0F766E", emoji: "✨", tag: "JUST IN", title: "New Arrivals", subtitle: "Discover the latest additions", cta: "Explore", type: "banner" },
  { name: "Save 20%", bg: "#EA580C", accent: "#C2410C", emoji: "💰", tag: "SAVE MORE", title: "Get 20% OFF", subtitle: "Use code ZAPPY20 at checkout", cta: "Apply Code", type: "banner" },
  { name: "Organic Fresh", bg: "#16A34A", accent: "#15803D", emoji: "🌿", tag: "CERTIFIED ORGANIC", title: "Go Organic", subtitle: "100% natural, pesticide-free produce", cta: "Shop Organic", type: "banner" },
  { name: "Breakfast Special", bg: "#D97706", accent: "#B45309", emoji: "🍳", tag: "MORNING DEAL", title: "Breakfast Special", subtitle: "Fresh eggs, bread & dairy delivered", cta: "Order Now", type: "banner" },
  { name: "Festival Offer", bg: "#9333EA", accent: "#7E22CE", emoji: "🪔", tag: "FESTIVE SPECIAL", title: "Festival Offer", subtitle: "Celebrate with special savings", cta: "View Offers", type: "banner" },
  { name: "Combo Deals", bg: "#0891B2", accent: "#0E7490", emoji: "🎁", tag: "COMBO PACK", title: "Buy More Save More", subtitle: "Combo packs starting ₹99", cta: "See Combos", type: "banner" },
  { name: "Flat ₹50 Off", bg: "#BE185D", accent: "#9D174D", emoji: "🏷️", tag: "MEGA DEAL", title: "Flat ₹50 Off", subtitle: "On orders above ₹299 — code FLAT50", cta: "Shop Now", type: "banner" },
  { name: "Refer & Earn", bg: "#6D28D9", accent: "#5B21B6", emoji: "🤝", tag: "EARN CREDITS", title: "Refer & Earn", subtitle: "Get ₹50 credit for every referral", cta: "Invite Friends", type: "banner" },
  { name: "Midnight Sale", bg: "#1E1B4B", accent: "#312E81", emoji: "🌙", tag: "NIGHT SPECIAL", title: "Midnight Sale", subtitle: "Exclusive deals after 11 PM", cta: "Order Now", type: "banner" },
  { name: "Farm Direct", bg: "#365314", accent: "#3F6212", emoji: "🌾", tag: "DIRECT FROM FARM", title: "Farm to Door", subtitle: "Sourced directly from trusted farmers", cta: "Shop Fresh", type: "banner" },
  { name: "Loyalty Points", bg: "#92400E", accent: "#78350F", emoji: "⭐", tag: "LOYALTY REWARD", title: "Earn Points", subtitle: "Shop & earn reward points today", cta: "Earn Now", type: "banner" },
  { name: "Snack Time", bg: "#B45309", accent: "#92400E", emoji: "🍿", tag: "SNACK DEAL", title: "Snack Time!", subtitle: "Munchies delivered in 10 minutes", cta: "Order Snacks", type: "tile" },
  { name: "Dairy Fresh", bg: "#1D4ED8", accent: "#1E40AF", emoji: "🥛", tag: "DAILY FRESH", title: "Fresh Dairy", subtitle: "Milk, curd & more — every morning", cta: "Subscribe", type: "tile" },
  { name: "Healthy Picks", bg: "#15803D", accent: "#166534", emoji: "🥗", tag: "HEALTHY LIVING", title: "Healthy Picks", subtitle: "Nutritious food for your family", cta: "Shop Healthy", type: "tile" },
  { name: "Family Pack", bg: "#7C3AED", accent: "#6D28D9", emoji: "👨‍👩‍👧‍👦", tag: "FAMILY SIZE", title: "Family Pack", subtitle: "Bigger packs, bigger savings", cta: "View Packs", type: "tile" },
  { name: "Student Deal", bg: "#0C4A6E", accent: "#075985", emoji: "🎓", tag: "STUDENT OFFER", title: "Student Deal", subtitle: "Extra 10% off with student ID", cta: "Claim Now", type: "tile" },
  { name: "Happy Hours", bg: "#7E22CE", accent: "#6B21A8", emoji: "⏰", tag: "4PM–7PM ONLY", title: "Happy Hours", subtitle: "Special prices every evening", cta: "Shop Now", type: "tile" },
  { name: "Zero Waste", bg: "#166534", accent: "#14532D", emoji: "♻️", tag: "ECO FRIENDLY", title: "Go Green", subtitle: "Sustainable packaging, fresh products", cta: "Shop Green", type: "tile" },
  { name: "Grocery Bundle", bg: "#1E40AF", accent: "#1D4ED8", emoji: "🛍️", tag: "BUNDLE DEAL", title: "Grocery Bundle", subtitle: "Essential bundles from ₹199", cta: "Pick Bundle", type: "tile" },
  { name: "Morning Fresh", bg: "#C2410C", accent: "#9A3412", emoji: "🌅", tag: "EARLY BIRD", title: "Morning Fresh", subtitle: "Order before 8 AM, free delivery", cta: "Order Now", type: "tile" },
  { name: "Premium Quality", bg: "#374151", accent: "#1F2937", emoji: "💎", tag: "PREMIUM RANGE", title: "Premium Quality", subtitle: "Hand-picked premium products", cta: "Explore", type: "tile" },
];

function AdModal({ ad, onClose, onSave }: {
  ad: Ad | null;
  onClose: () => void;
  onSave: (data: Partial<Ad>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    title: ad?.title ?? "",
    subtitle: ad?.subtitle ?? "",
    cta: ad?.cta ?? "Shop Now",
    imageUrl: ad?.imageUrl ?? "",
    bgColor: ad?.bgColor ?? "#0C831F",
    accentColor: ad?.accentColor ?? "#0A6B1A",
    emoji: ad?.emoji ?? "🛒",
    type: ad?.type ?? "banner",
    link: ad?.link ?? "/",
    tag: ad?.tag ?? "",
    active: ad?.active ?? true,
    sortOrder: String(ad?.sortOrder ?? 0),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"details" | "templates">(ad ? "details" : "templates");

  const applyTemplate = (t: typeof TEMPLATES[0]) => {
    setForm((f) => ({
      ...f,
      title: t.title,
      subtitle: t.subtitle,
      cta: t.cta,
      bgColor: t.bg,
      accentColor: t.accent,
      emoji: t.emoji,
      type: t.type,
      tag: t.tag,
    }));
    setActiveTab("details");
  };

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

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl border">
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-card z-10">
          <div>
            <h2 className="font-bold text-lg">{ad ? "Edit Ad" : "Create Ad"}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Design your promotional banner</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors"><X size={18} /></button>
        </div>

        {/* Live Preview */}
        <div className="px-6 pt-5">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Live Preview</p>
          <div className="rounded-2xl overflow-hidden h-32 flex items-center px-5 relative" style={{ backgroundColor: form.bgColor }}>
            <div className="absolute inset-0 flex items-center justify-end pr-5 opacity-15">
              <span style={{ fontSize: 80 }}>{form.emoji}</span>
            </div>
            <div className="relative z-10">
              {form.tag && (
                <div className="inline-block bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded mb-2">
                  {form.tag}
                </div>
              )}
              <p className="text-white text-xl font-bold">{form.title || "Ad Title"}</p>
              <p className="text-white/80 text-xs mt-0.5">{form.subtitle || "Ad subtitle text"}</p>
              <div className="bg-white rounded-lg px-3 py-1.5 inline-flex items-center gap-1 mt-2">
                <span className="text-xs font-bold" style={{ color: form.bgColor }}>{form.cta}</span>
              </div>
            </div>
            <div className="absolute top-3 right-3">
              <span className={cn("text-xs font-semibold px-2 py-1 rounded-full", form.type === "banner" ? "bg-white/20 text-white" : "bg-yellow-400/80 text-black")}>
                {form.type}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 pt-4">
          {(["templates", "details"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "flex-1 py-2 text-sm font-semibold rounded-xl transition-colors capitalize",
                activeTab === tab ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"
              )}
            >
              {tab === "templates" ? "25 Templates" : "Edit Details"}
            </button>
          ))}
        </div>

        {activeTab === "templates" ? (
          <div className="p-6 space-y-3">
            <p className="text-xs text-muted-foreground">Click a template to apply it, then switch to Edit Details to customise.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-96 overflow-y-auto pr-1">
              {TEMPLATES.map((t, i) => (
                <button
                  key={i}
                  onClick={() => applyTemplate(t)}
                  className="rounded-xl overflow-hidden h-20 relative flex items-end p-2 text-left hover:ring-2 hover:ring-primary transition-all"
                  style={{ backgroundColor: t.bg }}
                >
                  <div className="absolute top-2 right-2 text-xl opacity-60">{t.emoji}</div>
                  <div>
                    <p className="text-white text-xs font-bold leading-tight">{t.name}</p>
                    <p className="text-white/60 text-xs">{t.type}</p>
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className="bg-white/20 text-white text-xs font-semibold px-1.5 py-0.5 rounded">#{i + 1}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="text-sm text-destructive bg-destructive/10 rounded-xl p-3 border border-destructive/20">{error}</div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-sm font-semibold block mb-1.5">Ad Title *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Get 20% OFF" required
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-semibold block mb-1.5">Subtitle</label>
                <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="e.g. Use code ZAPPY20 at checkout"
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">Button Text</label>
                <input value={form.cta} onChange={(e) => setForm({ ...form, cta: e.target.value })}
                  placeholder="Shop Now"
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">Tag Label</label>
                <input value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  placeholder="LIMITED OFFER"
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">Emoji</label>
                <input value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                  placeholder="🛒"
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">Ad Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background">
                  <option value="banner">Banner (top carousel)</option>
                  <option value="tile">Tile (deal grid)</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">Background Color</label>
                <div className="flex gap-2 items-center">
                  <input type="color" value={form.bgColor} onChange={(e) => setForm({ ...form, bgColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border cursor-pointer" />
                  <input value={form.bgColor} onChange={(e) => setForm({ ...form, bgColor: e.target.value })}
                    className="flex-1 border rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">Accent Color</label>
                <div className="flex gap-2 items-center">
                  <input type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border cursor-pointer" />
                  <input value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                    className="flex-1 border rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
                </div>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-semibold block mb-1.5">Image URL (optional)</label>
                <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">Link / Route</label>
                <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })}
                  placeholder="/ or /category/1"
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1.5">Sort Order</label>
                <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                  className="w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background" />
              </div>
              <div className="col-span-2 flex items-center gap-3">
                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-primary w-4 h-4" />
                  <span className="font-semibold">Active (visible to users)</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose}
                className="flex-1 border rounded-xl py-3 text-sm font-semibold hover:bg-muted transition-colors">Cancel</button>
              <button type="submit" disabled={saving}
                className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-60">
                {saving ? "Saving…" : ad ? "Update Ad" : "Create Ad"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function Ads() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalAd, setModalAd] = useState<Ad | null | undefined>(undefined);
  const [typeFilter, setTypeFilter] = useState<"all" | "banner" | "tile">("all");

  const load = async () => {
    const data = await api.getAds();
    setAds(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (data: Partial<Ad>) => {
    if (modalAd) {
      await api.updateAd(modalAd.id, data);
    } else {
      await api.createAd(data);
    }
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this ad?")) return;
    await api.deleteAd(id);
    setAds((a) => a.filter((ad) => ad.id !== id));
  };

  const handleToggle = async (ad: Ad) => {
    await api.updateAd(ad.id, { active: !ad.active });
    setAds((prev) => prev.map((a) => a.id === ad.id ? { ...a, active: !a.active } : a));
  };

  const filtered = ads.filter((a) => typeFilter === "all" || a.type === typeFilter);
  const bannerCount = ads.filter((a) => a.type === "banner").length;
  const tileCount = ads.filter((a) => a.type === "tile").length;
  const activeCount = ads.filter((a) => a.active).length;

  if (loading) return (
    <div className="space-y-4">
      <div className="h-8 w-40 bg-muted rounded animate-pulse" />
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ads Manager</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{ads.length} ads total · {activeCount} active</p>
        </div>
        <button
          onClick={() => setModalAd(null)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus size={16} /> Create Ad
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "All Ads", value: ads.length, key: "all", icon: Megaphone, color: "text-blue-600 bg-blue-50" },
          { label: "Banner Ads", value: bannerCount, key: "banner", icon: Rows, color: "text-emerald-600 bg-emerald-50" },
          { label: "Tile Ads", value: tileCount, key: "tile", icon: LayoutGrid, color: "text-violet-600 bg-violet-50" },
        ].map((s) => (
          <button
            key={s.key}
            onClick={() => setTypeFilter(s.key as any)}
            className={cn(
              "flex items-center gap-3 p-4 rounded-xl border text-left transition-all",
              typeFilter === s.key ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-card hover:bg-muted/60"
            )}
          >
            <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0",
              typeFilter === s.key ? "bg-white/20" : s.color.split(" ")[1])}>
              <s.icon size={18} className={typeFilter === s.key ? "text-white" : s.color.split(" ")[0]} />
            </div>
            <div>
              <p className={cn("text-xl font-bold", typeFilter === s.key ? "text-white" : "")}>{s.value}</p>
              <p className={cn("text-xs font-medium", typeFilter === s.key ? "text-white/80" : "text-muted-foreground")}>{s.label}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Ads Grid */}
      {filtered.length === 0 ? (
        <div className="bg-card border rounded-2xl p-12 text-center text-muted-foreground">
          <Megaphone size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">No ads yet</p>
          <p className="text-sm mt-1">Create your first ad using one of 25 pre-built templates</p>
          <button onClick={() => setModalAd(null)}
            className="mt-4 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors inline-flex items-center gap-2">
            <Plus size={15} /> Create First Ad
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ad) => (
            <div key={ad.id} className="border rounded-2xl overflow-hidden bg-card group hover:shadow-md transition-all">
              {/* Ad preview */}
              <div className="h-28 relative flex items-center px-4" style={{ backgroundColor: ad.bgColor }}>
                <div className="absolute inset-0 flex items-center justify-end pr-4 opacity-20 text-7xl">
                  {ad.emoji}
                </div>
                <div className="relative z-10 flex-1">
                  {ad.tag && (
                    <div className="inline-block bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded mb-1.5">{ad.tag}</div>
                  )}
                  <p className="text-white font-bold text-base leading-tight">{ad.title}</p>
                  <p className="text-white/70 text-xs mt-0.5 line-clamp-1">{ad.subtitle}</p>
                </div>
                <div className="absolute top-2 right-2 flex gap-1.5">
                  <span className={cn("text-xs font-bold px-2 py-1 rounded-full", ad.type === "banner" ? "bg-white/20 text-white" : "bg-yellow-400/90 text-black")}>
                    {ad.type}
                  </span>
                  {!ad.active && (
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-black/40 text-white">Hidden</span>
                  )}
                </div>
              </div>

              {/* Card footer */}
              <div className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{ad.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-mono">{ad.link}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleToggle(ad)}
                    title={ad.active ? "Hide ad" : "Show ad"}
                    className="p-1.5 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground"
                  >
                    {ad.active ? <Eye size={15} /> : <EyeOff size={15} />}
                  </button>
                  <button onClick={() => setModalAd(ad)} className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => handleDelete(ad.id)} className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors text-muted-foreground hover:text-destructive">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Add card */}
          <button
            onClick={() => setModalAd(null)}
            className="border-2 border-dashed border-primary/30 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary/50 hover:text-primary hover:border-primary/60 hover:bg-primary/5 transition-all min-h-[180px]"
          >
            <Plus size={28} />
            <span className="text-sm font-semibold">New Ad</span>
            <span className="text-xs text-center">25 templates available</span>
          </button>
        </div>
      )}

      {modalAd !== undefined && (
        <AdModal ad={modalAd} onClose={() => setModalAd(undefined)} onSave={handleSave} />
      )}
    </div>
  );
}
