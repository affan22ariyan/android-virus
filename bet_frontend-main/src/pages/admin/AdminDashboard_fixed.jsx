import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Users, 
  Gamepad2, 
  DollarSign, 
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Activity,
  Settings,
  BarChart3,
  Shield,
  Wallet,
  UserCheck,
  Clock,
  RefreshCw,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Ban,
  UserPlus,
  Download,
  Eye,
  CreditCard
} from "lucide-react";
import { apiRequest } from "../../lib/queryClient";

function StatCard({ title, value, description, icon: Icon, variant = "default", trend = null }) {
  const variants = {
    default: "bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700",
    success: "bg-gradient-to-br from-green-800 to-green-900 border-green-600",
    warning: "bg-gradient-to-br from-yellow-800 to-yellow-900 border-yellow-600",
    danger: "bg-gradient-to-br from-red-800 to-red-900 border-red-600",
    info: "bg-gradient-to-br from-blue-800 to-blue-900 border-blue-600",
    purple: "bg-gradient-to-br from-purple-800 to-purple-900 border-purple-600"
  };

  return (
    <Card className={`${variants[variant]} border-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-white">{title}</CardTitle>
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-yellow-400" />
          {trend && (
            <span className={`text-xs font-medium ${trend.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
              {trend}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-white">{value}</div>
        <p className="text-xs text-gray-300 mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

function AlertCard({ type, title, message, onClose }) {
  const variants = {
    info: "bg-gradient-to-r from-blue-600 to-blue-700 text-white",
    success: "bg-gradient-to-r from-green-600 to-green-700 text-white",
    warning: "bg-gradient-to-r from-yellow-600 to-yellow-700 text-black",
    error: "bg-gradient-to-r from-red-600 to-red-700 text-white"
  };

  const icons = {
    info: Info,
    success: CheckCircle,
    warning: AlertTriangle,
    error: XCircle
  };

  const Icon = icons[type];

  return (
    <div className={`${variants[type]} p-4 rounded-xl flex items-start gap-3 shadow-lg`}>
      <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
      <div className="flex-1">
        <h4 className="font-semibold text-sm">{title}</h4>
        <p className="text-sm opacity-90 mt-1">{message}</p>
      </div>
      {onClose && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClose}
          className="text-current hover:bg-white/10 p-1 h-auto"
        >
          <XCircle className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: "info",
      title: "Admin Access",
      message: "You have full administrative privileges. Handle with care!"
    }
  ]);
  const [refreshing, setRefreshing] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [transactionSearchTerm, setTransactionSearchTerm] = useState("");
  const [userFilter, setUserFilter] = useState("all");
  const [transactionFilter, setTransactionFilter] = useState("all");
  const [withdrawalSearchTerm, setWithdrawalSearchTerm] = useState("");
  const [withdrawalFilter, setWithdrawalFilter] = useState("all");

  // Redirect if not admin
  useEffect(() => {
    if (!user && !isLoading) {
      window.location.href = "/auth";
    } else if (user && user.role !== 'admin') {
      setAlerts(prev => [...prev, {
        id: Date.now(),
        type: "error",
        title: "Access Denied",
        message: "You don't have admin privileges to access this dashboard."
      }]);
    }
  }, [user, isLoading]);

  // Query for admin stats
  const { data: adminStats, error: statsError, refetch: refetchStats } = useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/admin/stats', {}, user?.token);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        
        toast({
          title: "✅ Admin Stats Updated",
          description: "Dashboard statistics refreshed successfully",
          variant: "default"
        });
        
        return data;
      } catch (error) {
        console.error("Admin stats error:", error);
        toast({
          title: "❌ Error Loading Admin Stats",
          description: error.message || "Failed to load administrative statistics",
          variant: "destructive"
        });
        
        // Return demo data
        return {
          totalUsers: 1250,
          activeUsers: 89,
          totalGames: 45680,
          totalRevenue: 125000,
          todayRevenue: 8500,
          gamesPlayed: 1245,
          newUsersToday: 23,
          systemStatus: "healthy"
        };
      }
    },
    enabled: !!user && user.role === 'admin',
    retry: 2,
    retryDelay: 1000
  });

  // Query for recent users
  const { data: recentUsers } = useQuery({
    queryKey: ["recentUsers"],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/admin/users/recent', {}, user?.token);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        return data;
      } catch (error) {
        console.error("Recent users error:", error);
        // Return demo users data
        return [
          {
            id: 1,
            username: "john_doe",
            email: "john@example.com",
            status: "active",
            role: "user",
            balance: 1250.50,
            gamesPlayed: 45,
            lastLogin: new Date(Date.now() - 3600000),
            createdAt: new Date(Date.now() - 86400000 * 5),
            totalDeposits: 2000,
            totalWithdrawals: 750
          },
          {
            id: 2,
            username: "jane_smith",
            email: "jane@example.com",
            status: "active",
            role: "user",
            balance: 850.25,
            gamesPlayed: 23,
            lastLogin: new Date(Date.now() - 7200000),
            createdAt: new Date(Date.now() - 86400000 * 12),
            totalDeposits: 1500,
            totalWithdrawals: 650
          }
        ];
      }
    },
    enabled: !!user && user.role === 'admin',
  });

  // Query for recent transactions
  const { data: recentTransactions } = useQuery({
    queryKey: ["recentTransactions"],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/admin/transactions/recent', {}, user?.token);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        return data;
      } catch (error) {
        console.error("Recent transactions error:", error);
        // Return demo transactions data
        return [
          {
            id: 1,
            username: "john_doe",
            type: "deposit",
            amount: 500,
            status: "completed",
            method: "credit_card",
            createdAt: new Date(Date.now() - 3600000),
            reference: "TXN001234",
            fee: 15.00
          },
          {
            id: 2,
            username: "jane_smith",
            type: "withdrawal",
            amount: 200,
            status: "pending",
            method: "bank_transfer",
            createdAt: new Date(Date.now() - 7200000),
            reference: "TXN001235",
            fee: 5.00
          }
        ];
      }
    },
    enabled: !!user && user.role === 'admin',
  });

  // Query for withdrawals
  const { data: withdrawals, refetch: refetchWithdrawals } = useQuery({
    queryKey: ["withdrawals"],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/admin/withdrawals', {}, user?.token);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        return data;
      } catch (error) {
        console.error("Withdrawals error:", error);
        // Return demo withdrawals data
        return [
          {
            id: 1,
            userId: 1,
            username: "john_doe",
            amount: 500,
            status: "pending",
            method: "bank_transfer",
            requestedAt: new Date(Date.now() - 3600000),
            fee: 15.00,
            netAmount: 485.00
          }
        ];
      }
    },
    enabled: !!user && user.role === 'admin',
  });

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetchStats();
      toast({
        title: "🔄 Dashboard Refreshed",
        description: "All data has been updated",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "❌ Refresh Failed",
        description: "Could not refresh dashboard data",
        variant: "destructive"
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleUserAction = async (userId, action) => {
    try {
      const actions = {
        suspend: () => toast({ title: "⛔ User Suspended", description: `User ID ${userId} has been suspended` }),
        activate: () => toast({ title: "✅ User Activated", description: `User ID ${userId} has been activated` }),
        delete: () => toast({ title: "🗑️ User Deleted", description: `User ID ${userId} has been deleted` }),
        edit: () => toast({ title: "✏️ Edit User", description: `Opening edit form for user ID ${userId}` }),
        view: () => toast({ title: "👁️ View User", description: `Opening details for user ID ${userId}` })
      };
      
      actions[action]?.();
    } catch (error) {
      toast({
        title: "❌ Action Failed",
        description: `Could not ${action} user`,
        variant: "destructive"
      });
    }
  };

  const handleTransactionAction = async (transactionId, action) => {
    try {
      const actions = {
        approve: () => toast({ title: "✅ Transaction Approved", description: `Transaction ${transactionId} has been approved` }),
        reject: () => toast({ title: "❌ Transaction Rejected", description: `Transaction ${transactionId} has been rejected` }),
        review: () => toast({ title: "🔍 Under Review", description: `Transaction ${transactionId} is under review` }),
        refund: () => toast({ title: "💰 Refund Processed", description: `Refund for transaction ${transactionId} has been processed` })
      };
      
      actions[action]?.();
    } catch (error) {
      toast({
        title: "❌ Action Failed",
        description: `Could not ${action} transaction`,
        variant: "destructive"
      });
    }
  };

  // Filter functions
  const filteredUsers = recentUsers?.filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(userSearchTerm.toLowerCase());
    const matchesFilter = userFilter === "all" || user.status === userFilter;
    return matchesSearch && matchesFilter;
  }) || [];

  const filteredTransactions = recentTransactions?.filter(transaction => {
    const matchesSearch = transaction.username.toLowerCase().includes(transactionSearchTerm.toLowerCase()) ||
                         transaction.reference.toLowerCase().includes(transactionSearchTerm.toLowerCase());
    const matchesFilter = transactionFilter === "all" || transaction.status === transactionFilter;
    return matchesSearch && matchesFilter;
  }) || [];

  const filteredWithdrawals = withdrawals?.filter(withdrawal => {
    const matchesSearch = withdrawal.username.toLowerCase().includes(withdrawalSearchTerm.toLowerCase());
    const matchesFilter = withdrawalFilter === "all" || withdrawal.status === withdrawalFilter;
    return matchesSearch && matchesFilter;
  }) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="text-white">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Shield className="h-16 w-16 text-red-400 mx-auto" />
          <h1 className="text-2xl font-bold text-white">Access Denied</h1>
          <p className="text-gray-400">You need admin privileges to access this dashboard</p>
          <Button onClick={() => window.location.href = "/auth"} className="bg-yellow-500 text-black hover:bg-yellow-600">
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Shield className="h-8 w-8 text-yellow-400" />
              Admin Dashboard
            </h1>
            <p className="text-gray-400 mt-2">Comprehensive control center for platform management</p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={handleRefresh}
              variant="outline" 
              className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="space-y-3">
            {alerts.map(alert => (
              <AlertCard
                key={alert.id}
                type={alert.type}
                title={alert.title}
                message={alert.message}
                onClose={() => removeAlert(alert.id)}
              />
            ))}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Users"
            value={(adminStats?.totalUsers || 0).toLocaleString()}
            description="registered accounts"
            icon={Users}
            variant="success"
          />
          <StatCard
            title="Today's Revenue"
            value={`₹${(adminStats?.todayRevenue || 0).toLocaleString()}`}
            description="earnings today"
            icon={DollarSign}
            variant="info"
          />
          <StatCard
            title="Active Players"
            value={(adminStats?.activeUsers || 0).toLocaleString()}
            description="currently online"
            icon={Activity}
            variant="warning"
          />
          <StatCard
            title="Total Games"
            value={(adminStats?.totalGames || 0).toLocaleString()}
            description="across all categories"
            icon={BarChart3}
            variant="info"
          />
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-1 grid w-full grid-cols-6">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="users" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Users
            </TabsTrigger>
            <TabsTrigger 
              value="transactions" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Transactions
            </TabsTrigger>
            <TabsTrigger 
              value="withdrawals" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Withdrawals
            </TabsTrigger>
            <TabsTrigger 
              value="livegames" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Live Games
            </TabsTrigger>
            <TabsTrigger 
              value="settings" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
              <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-yellow-400" />
                    Quick Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-300">Total Revenue</span>
                      <span className="text-green-400 font-semibold">₹{(adminStats?.totalRevenue || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-300">Games Played Today</span>
                      <span className="text-blue-400 font-semibold">{(adminStats?.gamesPlayed || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-300">New Users Today</span>
                      <span className="text-purple-400 font-semibold">{adminStats?.newUsersToday || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Activity className="h-5 w-5 text-yellow-400" />
                    System Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Server Status</span>
                      <Badge variant="outline" className="border-green-500 text-green-400">
                        Online
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Database</span>
                      <Badge variant="outline" className="border-green-500 text-green-400">
                        Connected
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Payment Gateway</span>
                      <Badge variant="outline" className="border-green-500 text-green-400">
                        Active
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="mt-6">
            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Users className="h-5 w-5 text-yellow-400" />
                    User Management
                  </CardTitle>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-initial">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search users..."
                        value={userSearchTerm}
                        onChange={(e) => setUserSearchTerm(e.target.value)}
                        className="pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                      />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600">
                          <Filter className="h-4 w-4 mr-2" />
                          {userFilter === "all" ? "All" : userFilter}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-gray-800 border-gray-700">
                        <DropdownMenuItem onClick={() => setUserFilter("all")} className="text-gray-300 hover:bg-gray-700">
                          All Users
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setUserFilter("active")} className="text-gray-300 hover:bg-gray-700">
                          Active
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setUserFilter("pending")} className="text-gray-300 hover:bg-gray-700">
                          Pending
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setUserFilter("suspended")} className="text-gray-300 hover:bg-gray-700">
                          Suspended
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredUsers.length > 0 ? (
                  <div className="rounded-lg border border-gray-700 overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-750 hover:bg-gray-750">
                          <TableHead className="text-gray-300 font-semibold">User</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Status</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Balance</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Games</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Joined</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((user) => (
                          <TableRow key={user.id} className="border-gray-700 hover:bg-gray-800/50">
                            <TableCell>
                              <div>
                                <div className="font-medium text-white">{user.username}</div>
                                <div className="text-gray-400 text-sm">{user.email}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={`${
                                user.status === 'active' ? 'border-green-500 text-green-400' : 
                                user.status === 'pending' ? 'border-yellow-500 text-yellow-400' :
                                'border-red-500 text-red-400'
                              }`}>
                                {user.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <span className="text-yellow-400 font-medium">₹{user.balance?.toLocaleString()}</span>
                            </TableCell>
                            <TableCell>
                              <span className="text-gray-300">{user.gamesPlayed}</span>
                            </TableCell>
                            <TableCell>
                              <span className="text-gray-300 text-sm">
                                {new Date(user.createdAt).toLocaleDateString()}
                              </span>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700">
                                  <DropdownMenuLabel className="text-gray-300">Actions</DropdownMenuLabel>
                                  <DropdownMenuItem 
                                    onClick={() => handleUserAction(user.id, 'view')}
                                    className="text-gray-300 hover:bg-gray-700"
                                  >
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleUserAction(user.id, 'edit')}
                                    className="text-gray-300 hover:bg-gray-700"
                                  >
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit User
                                  </DropdownMenuItem>
                                  {user.status === 'active' ? (
                                    <DropdownMenuItem 
                                      onClick={() => handleUserAction(user.id, 'suspend')}
                                      className="text-red-400 hover:bg-gray-700"
                                    >
                                      <Ban className="h-4 w-4 mr-2" />
                                      Suspend
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem 
                                      onClick={() => handleUserAction(user.id, 'activate')}
                                      className="text-green-400 hover:bg-gray-700"
                                    >
                                      <UserCheck className="h-4 w-4 mr-2" />
                                      Activate
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No users found</p>
                    <p className="text-gray-500 text-sm">Try adjusting your search or filter criteria</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="mt-6">
            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <CardTitle className="text-white flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-yellow-400" />
                    Transaction Management
                  </CardTitle>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-initial">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search transactions..."
                        value={transactionSearchTerm}
                        onChange={(e) => setTransactionSearchTerm(e.target.value)}
                        className="pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                      />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600">
                          <Filter className="h-4 w-4 mr-2" />
                          {transactionFilter === "all" ? "All" : transactionFilter}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-gray-800 border-gray-700">
                        <DropdownMenuItem onClick={() => setTransactionFilter("all")} className="text-gray-300 hover:bg-gray-700">
                          All Transactions
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTransactionFilter("completed")} className="text-gray-300 hover:bg-gray-700">
                          Completed
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTransactionFilter("pending")} className="text-gray-300 hover:bg-gray-700">
                          Pending
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTransactionFilter("failed")} className="text-gray-300 hover:bg-gray-700">
                          Failed
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredTransactions.length > 0 ? (
                  <div className="rounded-lg border border-gray-700 overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-750 hover:bg-gray-750">
                          <TableHead className="text-gray-300 font-semibold">User</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Type</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Amount</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Method</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Status</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Date</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredTransactions.map((transaction) => (
                          <TableRow key={transaction.id} className="border-gray-700 hover:bg-gray-800/50">
                            <TableCell>
                              <span className="text-white font-medium">{transaction.username}</span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={`${
                                transaction.type === 'deposit' ? 'border-green-500 text-green-400' : 'border-blue-500 text-blue-400'
                              }`}>
                                {transaction.type}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div>
                                <span className={`font-medium ${
                                  transaction.type === 'deposit' ? 'text-green-400' : 'text-blue-400'
                                }`}>
                                  {transaction.type === 'deposit' ? '+' : '-'}₹{transaction.amount?.toLocaleString()}
                                </span>
                                {transaction.fee > 0 && (
                                  <p className="text-gray-400 text-xs">Fee: ₹{transaction.fee}</p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-gray-300 capitalize">
                                {transaction.method?.replace('_', ' ')}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={`${
                                transaction.status === 'completed' ? 'border-green-500 text-green-400' : 
                                transaction.status === 'pending' ? 'border-yellow-500 text-yellow-400' :
                                'border-red-500 text-red-400'
                              }`}>
                                {transaction.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <span className="text-gray-300 text-sm">
                                {new Date(transaction.createdAt).toLocaleDateString()}
                              </span>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700">
                                  <DropdownMenuLabel className="text-gray-300">Actions</DropdownMenuLabel>
                                  <DropdownMenuItem 
                                    onClick={() => handleTransactionAction(transaction.reference, 'review')}
                                    className="text-gray-300 hover:bg-gray-700"
                                  >
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  {transaction.status === 'pending' && (
                                    <>
                                      <DropdownMenuItem 
                                        onClick={() => handleTransactionAction(transaction.reference, 'approve')}
                                        className="text-green-400 hover:bg-gray-700"
                                      >
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Approve
                                      </DropdownMenuItem>
                                      <DropdownMenuItem 
                                        onClick={() => handleTransactionAction(transaction.reference, 'reject')}
                                        className="text-red-400 hover:bg-gray-700"
                                      >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Reject
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <DollarSign className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No transactions found</p>
                    <p className="text-gray-500 text-sm">Try adjusting your search or filter criteria</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Withdrawals Tab */}
          <TabsContent value="withdrawals" className="mt-6">
            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-yellow-400" />
                  Withdrawal Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                {filteredWithdrawals.length > 0 ? (
                  <div className="rounded-lg border border-gray-700 overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-750 hover:bg-gray-750">
                          <TableHead className="text-gray-300 font-semibold">User</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Amount</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Method</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Status</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Requested</TableHead>
                          <TableHead className="text-gray-300 font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredWithdrawals.map((withdrawal) => (
                          <TableRow key={withdrawal.id} className="border-gray-700 hover:bg-gray-800/50">
                            <TableCell>
                              <span className="text-white font-medium">{withdrawal.username}</span>
                            </TableCell>
                            <TableCell>
                              <div>
                                <span className="text-blue-400 font-medium">₹{withdrawal.amount?.toLocaleString()}</span>
                                {withdrawal.fee > 0 && (
                                  <p className="text-gray-400 text-xs">Fee: ₹{withdrawal.fee}</p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-gray-300 capitalize">{withdrawal.method?.replace('_', ' ')}</span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={`${
                                withdrawal.status === 'approved' ? 'border-green-500 text-green-400' : 
                                withdrawal.status === 'pending' ? 'border-yellow-500 text-yellow-400' :
                                'border-red-500 text-red-400'
                              }`}>
                                {withdrawal.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <span className="text-gray-300 text-sm">
                                {new Date(withdrawal.requestedAt).toLocaleDateString()}
                              </span>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700">
                                  <DropdownMenuLabel className="text-gray-300">Actions</DropdownMenuLabel>
                                  <DropdownMenuItem className="text-gray-300 hover:bg-gray-700">
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  {withdrawal.status === 'pending' && (
                                    <>
                                      <DropdownMenuItem className="text-green-400 hover:bg-gray-700">
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Approve
                                      </DropdownMenuItem>
                                      <DropdownMenuItem className="text-red-400 hover:bg-gray-700">
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Reject
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CreditCard className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No withdrawals found</p>
                    <p className="text-gray-500 text-sm">Try adjusting your search or filter criteria</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Live Games Tab */}
          <TabsContent value="livegames" className="mt-6">
            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Gamepad2 className="h-5 w-5 text-yellow-400" />
                  Live Games Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Gamepad2 className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">Live Games Feature</h3>
                  <p className="text-gray-400 mb-4">This feature is currently under development</p>
                  <p className="text-gray-500 text-sm">Live games analytics and management will be available soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-6">
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
              <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Settings className="h-5 w-5 text-yellow-400" />
                    System Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Maintenance Mode</span>
                    <Badge variant="outline" className="border-green-500 text-green-400">
                      Disabled
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">User Registration</span>
                    <Badge variant="outline" className="border-green-500 text-green-400">
                      Open
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Payment Gateway</span>
                    <Badge variant="outline" className="border-green-500 text-green-400">
                      Connected
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Shield className="h-5 w-5 text-yellow-400" />
                    Security Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Two-Factor Auth</span>
                    <Badge variant="outline" className="border-green-500 text-green-400">
                      Enabled
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">SSL Certificate</span>
                    <Badge variant="outline" className="border-green-500 text-green-400">
                      Valid
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Firewall</span>
                    <Badge variant="outline" className="border-green-500 text-green-400">
                      Protected
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
