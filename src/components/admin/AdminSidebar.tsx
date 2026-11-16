import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Users, UserPlus, ClipboardList, CreditCard, Tag, LogOut, X, Zap, Award, BarChart3, Lightbulb, Settings, Megaphone, TrendingUp, UserCheck } from "lucide-react";

interface AdminSidebarProps {
  onLogout: () => void;
  onClose?: () => void;
  isOpen?: boolean;
}

const menuGroups = [
  {
    title: "III Simpósio",
    badge: "Ativa",
    items: [
      { path: "/admin/iii", icon: LayoutDashboard, label: "Dashboard" },
      { path: "/admin/iii/pre-inscritos", icon: ClipboardList, label: "Pré-inscritos" },
      { path: "/admin/iii/sugestoes", icon: Lightbulb, label: "Sugestões" },
      { path: "/admin/iii/inscritos", icon: Users, label: "Inscritos" },
      { path: "/admin/iii/vendas", icon: TrendingUp, label: "Vendas (CRM)" },
      { path: "/admin/iii/relatorios", icon: BarChart3, label: "Relatórios" },
      { path: "/admin/checkin-ao-vivo", icon: UserCheck, label: "Check-in ao vivo" },
      { path: "/admin/anuncios", icon: Megaphone, label: "Anúncios" },
    ],
  },
  {
    title: "II Simpósio",
    badge: "Histórico",
    items: [
      { path: "/admin", icon: LayoutDashboard, label: "Dashboard" },
      { path: "/admin/inscritos", icon: Users, label: "Inscritos" },
      { path: "/admin/leads", icon: UserPlus, label: "Leads" },
      { path: "/admin/pagamentos", icon: CreditCard, label: "Pagamentos" },
      { path: "/admin/cupons", icon: Tag, label: "Cupons" },
      { path: "/admin/oferta-relampago", icon: Zap, label: "Oferta-relâmpago" },
      { path: "/admin/certificados", icon: Award, label: "Certificados" },
      { path: "/admin/ii/relatorios", icon: BarChart3, label: "Relatórios" },
    ],
  },
];

export function AdminSidebar({ onLogout, onClose, isOpen }: AdminSidebarProps) {
  const location = useLocation();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } md:translate-x-0 transition-transform duration-200 ease-in-out`}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-sidebar-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">S</span>
            </div>
            <span className="font-semibold text-sidebar-foreground">Admin Panel</span>
          </div>
          <button
            onClick={onClose}
            className="md:hidden p-1 hover:bg-sidebar-accent rounded-md transition-colors"
          >
            <X className="w-5 h-5 text-sidebar-foreground" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          {menuGroups.map((group) => (
            <div key={group.title} className="space-y-1 pb-3">
              <div className="flex items-center justify-between px-3 pb-1 pt-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-sidebar-foreground/70">{group.title}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${group.badge === "Ativa" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{group.badge}</span>
              </div>
          {group.items.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border">
          <Button variant="ghost" className={`w-full justify-start mb-1 ${location.pathname === "/admin/configuracoes" ? "bg-primary text-primary-foreground" : "text-sidebar-foreground"}`} asChild>
            <Link to="/admin/configuracoes" onClick={onClose} aria-current={location.pathname === "/admin/configuracoes" ? "page" : undefined}>
              <Settings className="w-5 h-5 mr-3" />
              Configurações
            </Link>
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={onLogout}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sair
          </Button>
        </div>
      </div>
    </aside>
  );
}
