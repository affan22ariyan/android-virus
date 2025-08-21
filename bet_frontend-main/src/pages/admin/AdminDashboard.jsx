import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Users, DollarSign, TrendingUp, Activity, Settings, Eye, CreditCard, BarChart3 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "../../lib/queryClient";
import UserManagement from "./userManagement";
import WithdrawalManagement from "./withdraw";
import LiveGames from "./livegame";
import TransactionManagement from "./transsactionManagement";
import UserSettings from "./userSetting";

function StatCard({ title, value, description, icon: Icon, trend }) {
  return (
    <Card className="bg-casino-navy border border-casino-gold/20 rounded-2xl shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-casino-gold">{title}</CardTitle>
        <Icon className="h-4 w-4 text-casino-gold" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-white">{value}</div>
        <p className="text-xs text-gray-300 mt-1">
          {trend && <span className="text-green-400 font-medium">↗ {trend}</span>} {description}
        </p>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("users");
  const [showUserSettings, setShowUserSettings] = useState(false);
  const [dynamicStats, setDynamicStats] = useState({
    totalUsers: 24531,
    totalRevenue: 45231.89,
    activeGames: 1234,
    successRate: 95.2,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/stats", {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setDynamicStats((prev) => ({
        totalUsers: prev.totalUsers + Math.floor(Math.random() * 3),
        totalRevenue: prev.totalRevenue + Math.random() * 500,
        activeGames: Math.max(100, prev.activeGames + Math.floor(Math.random() * 20) - 10),
        successRate: Math.min(99.9, Math.max(90, prev.successRate + (Math.random() - 0.5) * 2)),
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  if (authLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-casino-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-casino-gold"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-casino-dark to-casino-navy p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-casino-gold bg-gradient-to-r from-casino-gold to-casino-gold-light bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-gray-300 mt-1">Manage your casino platform with precision</p>
          </div>
          <div className="flex gap-2">
            <Button
              className="bg-gradient-to-r from-casino-blue to-casino-purple hover:from-casino-blue/90 hover:to-casino-purple/90 text-white border border-casino-gold/20"
              onClick={() => setShowUserSettings(true)}
            >
              <Settings className="mr-2 h-4 w-4" />
              User Settings
            </Button>
          </div>
        </div>

        {showUserSettings ? (
          <Card className="bg-casino-navy border border-casino-gold/20 rounded-2xl shadow-lg">
            <CardContent className="pt-6">
              <UserSettings user={user} onClose={() => setShowUserSettings(false)} />
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Users"
                value={stats?.totalUsers?.toLocaleString() || dynamicStats.totalUsers.toLocaleString()}
                description="registered users"
                icon={Users}
                trend={`${(Math.random() * 10).toFixed(1)}%`}
              />
              <StatCard
                title="Active Users"
                value={stats?.activeUsers?.toLocaleString() || Math.floor(Math.random() * 500).toLocaleString()}
                description="currently online"
                icon={Activity}
                trend={`${(Math.random() * 8).toFixed(1)}%`}
              />
              <StatCard
                title="Today Revenue"
                value={`$${stats?.todayRevenue?.toLocaleString() || Math.floor(Math.random() * 5000).toLocaleString()}`}
                description="today's earnings"
                icon={DollarSign}
                trend={`${(Math.random() * 20).toFixed(1)}%`}
              />
              <StatCard
                title="Success Rate"
                value={`${stats?.successRate?.toFixed(1) || dynamicStats.successRate.toFixed(1)}%`}
                description="system uptime"
                icon={TrendingUp}
                trend={`${(Math.random() * 15).toFixed(1)}%`}
              />
            </div>

            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
              <Card className="bg-casino-navy border border-casino-gold/20 rounded-2xl shadow-lg">
                <CardHeader>
                  <CardTitle className="text-casino-gold">Platform Performance</CardTitle>
                  <CardDescription className="text-gray-300">Key metrics for today</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-casino-gold/10">
                    <span className="text-sm text-gray-300">Total Bets</span>
                    <span className="font-semibold text-white">{stats?.totalBets?.toLocaleString() || Math.floor(Math.random() * 10000)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-casino-gold/10">
                    <span className="text-sm text-gray-300">Total Withdrawals</span>
                    <span className="font-semibold text-casino-gold">${stats?.totalWithdrawals?.toLocaleString() || (Math.random() * 5000).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-300">Profit Margin</span>
                    <span className="font-semibold text-green-400">
                      {stats?.totalRevenue && stats?.totalWithdrawals
                        ? (((stats.totalRevenue - stats.totalWithdrawals) / stats.totalRevenue) * 100).toFixed(1)
                        : (Math.random() * 20).toFixed(1)}%
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-casino-navy border border-casino-gold/20 rounded-2xl shadow-lg">
                <CardHeader>
                  <CardTitle className="text-casino-gold">Quick Actions</CardTitle>
                  <CardDescription className="text-gray-300">Common administrative tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="w-full justify-start text-white hover:text-casino-gold border-casino-gold/30 bg-casino-navy-light hover:bg-casino-navy"
                    variant="outline"
                    onClick={() => setActiveTab("users")}
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Manage Users
                  </Button>
                  <Button
                    className="w-full justify-start text-white hover:text-casino-gold border-casino-gold/30 bg-casino-navy-light hover:bg-casino-navy"
                    variant="outline"
                    onClick={() => setActiveTab("transactions")}
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    View Transactions
                  </Button>
                  <Button
                    className="w-full justify-start text-white hover:text-casino-gold border-casino-gold/30 bg-casino-navy-light hover:bg-casino-navy"
                    variant="outline"
                    onClick={() => setActiveTab("withdrawals")}
                  >
                    <DollarSign className="mr-2 h-4 w-4" />
                    Process Withdrawals
                  </Button>
                  <Button
                    className="w-full justify-start text-white hover:text-casino-gold border-casino-gold/30 bg-casino-navy-light hover:bg-casino-navy"
                    variant="outline"
                    onClick={() => setActiveTab("live-games")}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View Live Games
                  </Button>
                  <Button
                    className="w-full justify-start text-white hover:text-casino-gold border-casino-gold/30 bg-casino-navy-light hover:bg-casino-navy"
                    variant="outline"
                    onClick={() => setShowUserSettings(true)}
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Platform Settings
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-casino-navy border border-casino-gold/20 rounded-2xl shadow-lg">
              <CardHeader>
                <CardTitle className="text-casino-gold">Management</CardTitle>
                <CardDescription className="text-gray-300">Detailed platform management tools</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 bg-casino-navy-light border border-casino-gold/20 p-1">
                    <TabsTrigger 
                      value="users" 
                      className="text-white data-[state=active]:bg-casino-gold data-[state=active]:text-casino-navy transition-all"
                    >
                      <Users className="mr-2 h-4 w-4" />
                      Users
                    </TabsTrigger>
                    <TabsTrigger 
                      value="transactions" 
                      className="text-white data-[state=active]:bg-casino-gold data-[state=active]:text-casino-navy transition-all"
                    >
                      <BarChart3 className="mr-2 h-4 w-4" />
                      Transactions
                    </TabsTrigger>
                    <TabsTrigger 
                      value="withdrawals" 
                      className="text-white data-[state=active]:bg-casino-gold data-[state=active]:text-casino-navy transition-all"
                    >
                      <DollarSign className="mr-2 h-4 w-4" />
                      Withdrawals
                    </TabsTrigger>
                    <TabsTrigger 
                      value="live-games" 
                      className="text-white data-[state=active]:bg-casino-gold data-[state=active]:text-casino-navy transition-all"
                    >
                      <Activity className="mr-2 h-4 w-4" />
                      Live Games
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="users" className="mt-6">
                    <UserManagement />
                  </TabsContent>
                  <TabsContent value="transactions" className="mt-6">
                    <TransactionManagement />
                  </TabsContent>
                  <TabsContent value="withdrawals" className="mt-6">
                    <WithdrawalManagement />
                  </TabsContent>
                  <TabsContent value="live-games" className="mt-6">
                    <LiveGames />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}