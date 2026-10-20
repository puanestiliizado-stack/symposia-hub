import { useState } from "react";
import { Outlet, useLocation, Link, Navigate } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useAdminStats } from "@/hooks/useAdminStats";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { StatsCard } from "@/components/admin/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, UserPlus, Ticket, DollarSign, CalendarPlus, TrendingUp, Tag, Clock, XCircle, CheckCircle } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

function DashboardContent() {
  const { stats, loading } = useAdminStats();

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4">
        <StatsCard
          title="Total Inscritos"
          value={stats.totalInscritos}
          icon={Users}
          variant="primary"
          loading={loading}
        />
        <StatsCard
          title="Aprovados"
          value={stats.totalAprovados}
          icon={CheckCircle}
          variant="success"
          loading={loading}
        />
        <StatsCard
          title="Pendentes"
          value={stats.pendentes}
          icon={Clock}
          variant={stats.pendentes > 0 ? "warning" : "default"}
          loading={loading}
        />
        <StatsCard
          title="Cancelados"
          value={stats.cancelados}
          icon={XCircle}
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
          title="Receita Confirmada"
          value={`R$ ${stats.valorArrecadado.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`}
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
      </div>

      {/* Daily Evolution Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Evolução Diária (últimos 30 dias)</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-64 bg-muted animate-pulse rounded" />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={stats.dailyEvolution}>
                <defs>
                  <linearGradient id="colorInscritos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(142 76% 36%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(142 76% 36%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) => {
                    const d = new Date(v + "T12:00:00");
                    return `${d.getDate()}/${d.getMonth() + 1}`;
                  }}
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                />
                <YAxis allowDecimals={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <Tooltip
                  labelFormatter={(v) => {
                    const d = new Date(v + "T12:00:00");
                    return d.toLocaleDateString("pt-BR");
                  }}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--foreground))",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="inscritos"
                  name="Inscritos"
                  stroke="hsl(var(--primary))"
                  fillOpacity={1}
                  fill="url(#colorInscritos)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="leads"
                  name="Leads"
                  stroke="hsl(142 76% 36%)"
                  fillOpacity={1}
                  fill="url(#colorLeads)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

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
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link to="/admin/cupons">
                <Tag className="w-4 h-4 mr-2" />
                Ver Cupons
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
                <span className="text-muted-foreground">Ocupação (aprovados)</span>
                <span className="font-semibold">
                  {Math.round((stats.totalAprovados / 440) * 100)}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${Math.min((stats.totalAprovados / 440) * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">
                  {stats.totalAprovados} aprovados
                </span>
                <span className="text-muted-foreground">
                  {stats.vagasRestantes} vagas restantes
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t">
                <div className="text-center">
                  <p className="text-lg font-bold text-green-600">{stats.totalAprovados}</p>
                  <p className="text-xs text-muted-foreground">Aprovados</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-yellow-600">{stats.pendentes}</p>
                  <p className="text-xs text-muted-foreground">Pendentes</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-red-600">{stats.cancelados}</p>
                  <p className="text-xs text-muted-foreground">Cancelados</p>
                </div>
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

  if (!user) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-muted/30 flex">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={logout}
      />
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <AdminHeader
          userEmail={user?.email || ""}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 md:p-6">
          {isMainDashboard ? <DashboardContent /> : <Outlet context={{ user }} />}
        </main>
      </div>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
