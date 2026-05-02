import { Link, useRoute, useLocation } from "wouter";
import {
  LayoutDashboard, Package, Tag, ShoppingBag, Users, LogOut, Zap,
  Menu, X, ChevronRight, Megaphone, ExternalLink,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { isSuperAdmin } from "@/lib/auth";

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard", desc: "Overview & analytics" },
  { href: "/orders", icon: ShoppingBag, label: "Orders", desc: "Manage all orders" },
  { href: "/products", icon: Package, label: "Products", desc: "Inventory & catalog" },
  { href: "/categories", icon: Tag, label: "Categories", desc: "Product categories" },
  { href: "/ads", icon: Megaphone, label: "Ads Manager", desc: "Promotional banners" },
  { href: "/users", icon: Users, label: "Users", desc: "Customer management" },
];

function NavItem({ href, icon: Icon, label, desc, collapsed }: {
  href: string; icon: any; label: string; desc: string; collapsed?: boolean;
}) {
  const [isActive] = useRoute(href === "/" ? "/" : `${href}*`);
  return (
    <Link href={href}>
      <a
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group",
          isActive
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
        )}
        title={collapsed ? label : undefined}
      >
        <div className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
          isActive ? "bg-white/20" : "bg-sidebar-accent/60 group-hover:bg-sidebar-accent"
        )}>
          <Icon size={17} className={isActive ? "text-white" : ""} />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm leading-tight">{label}</p>
          </div>
        )}
        {!collapsed && isActive && <ChevronRight size={14} className="text-white/70" />}
      </a>
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isSA = isSuperAdmin(user);

  const SidebarContent = ({ collapsed = false }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border/60">
        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
          <Zap size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-sidebar-foreground text-base leading-tight">Zappy Admin</p>
            <p className="text-xs text-sidebar-foreground/50">Quick Commerce Dashboard</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavItem key={item.href} {...item} collapsed={collapsed} />
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-sidebar-border/60 space-y-1">
        <div className={cn("flex items-center gap-3 px-3 py-2 rounded-xl", collapsed ? "justify-center" : "")}>
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-sidebar-foreground truncate">{user?.name}</p>
              <p className="text-xs text-sidebar-foreground/50 capitalize">{user?.role}</p>
            </div>
          )}
        </div>
        <a
          href={`https://${window.location.hostname.replace(/\/admin.*/, "")}/`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-emerald-600 hover:bg-emerald-500/10 transition-colors",
            collapsed ? "justify-center" : ""
          )}
          title={collapsed ? "View App" : undefined}
        >
          <ExternalLink size={17} />
          {!collapsed && "View App"}
        </a>
        <button
          onClick={logout}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors",
            collapsed ? "justify-center" : ""
          )}
          title={collapsed ? "Logout" : undefined}
        >
          <LogOut size={17} />
          {!collapsed && "Logout"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-sidebar-border bg-sidebar flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-sidebar border-r border-sidebar-border flex flex-col shadow-2xl">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-muted z-10">
              <X size={20} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b bg-card md:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold text-base">Zappy Admin</span>
          </div>
          <div className="w-8" />
        </header>

        {/* Desktop topbar */}
        <header className="hidden md:flex items-center justify-between px-6 py-3 border-b bg-card/80 backdrop-blur-sm">
          <div className="text-sm text-muted-foreground">
            {isSA ? "Superadmin • Full access" : "Admin • Restricted access"}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 rounded-full px-3 py-1 text-xs font-medium">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              System Online
            </div>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
