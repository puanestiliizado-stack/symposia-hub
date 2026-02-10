import { useState } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useAdminStats } from "@/hooks/useAdminStats";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { StatsCard } from "@/components/admin/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, UserPlus, Ticket, DollarSign, CalendarPlus, TrendingUp } from "lucide-react";

function DashboardContent() {
  const { stats, loading } = useAdminStats();

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Total Inscritos"
          value={stats.totalInscritos}
          icon={Users}
          variant="primary"
          loading={loading}
        />
        <StatsCard
          title="Total Leads"
          value={stats.totalLeads}
          icon={UserPlus}
          loading={loading}
        />
        <StatsCard
          title="Vagas Restantes"
          value={stats.vagasRestantes}
          icon={Ticket}
          variant={stats.vagasRestantes < 50 ? "warning" : "default"}
          loading={loading}
        />
        <StatsCard
          title="Valor Arrecadado"
          value={`R$ ${stats.valorArrecadado.toLocaleString("pt-BR")}`}
          icon={DollarSign}
          variant="success"
          loading={loading}
        />
        <StatsCard
          title="Inscrições Hoje"
          value={stats.inscricoesHoje}
          icon={CalendarPlus}
          loading={loading}
        />
        <StatsCard
          title="Leads Hoje"
          value={stats.leadsHoje}
          icon={TrendingUp}
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link to="/admin/inscritos">
                <Users className="w-4 h-4 mr-2" />
                Ver Inscritos
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link to="/admin/leads">
                <UserPlus className="w-4 h-4 mr-2" />
                Ver Leads
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link to="/admin/pagamentos">
                <DollarSign className="w-4 h-4 mr-2" />
                Ver Pagamentos
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumo do Evento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Ocupação</span>
                <span className="font-semibold">
                  {Math.round((stats.totalInscritos / 440) * 100)}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${Math.min((stats.totalInscritos / 440) * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">
                  {stats.totalInscritos} inscritos
                </span>
                <span className="text-muted-foreground">
                  {stats.vagasRestantes} vagas restantes
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, loading, logout } = useAdminAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  const isMainDashboard = location.pathname === "/admin";

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={logout}
      />

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <AdminHeader
          userEmail={user?.email || ""}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 md:p-6">
          {isMainDashboard ? <DashboardContent /> : <Outlet />}
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
