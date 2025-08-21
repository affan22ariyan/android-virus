import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Wallet, 
  Gamepad2, 
  Trophy, 
  Star,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  DollarSign,
  Users,
  Activity,
  RefreshCw
} from "lucide-react";
import { FeaturedGames } from "@/components/sections/FeaturedGames";
import { WalletSection } from "@/components/sections/WalletSection.tsx";
import { GameDashboard } from "@/components/sections/GameDashboard";
import { apiRequest } from "../lib/queryClient";

function StatCard({ title, value, description, icon: Icon, variant = "default" }) {
  const variants = {
    default: "bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700",
    success: "bg-gradient-to-br from-green-800 to-green-900 border-green-600",
    warning: "bg-gradient-to-br from-yellow-800 to-yellow-900 border-yellow-600",
    danger: "bg-gradient-to-br from-red-800 to-red-900 border-red-600",
    info: "bg-gradient-to-br from-blue-800 to-blue-900 border-blue-600"
  };

  return (
    <Card className={`${variants[variant]} border-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-white">{title}</CardTitle>
        <Icon className="h-5 w-5 text-yellow-400" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-white mb-1">{value}</div>
        <p className="text-xs text-gray-300">{description}</p>
      </CardContent>
    </Card>
  );
}

function AlertMessage({ type, title, message, onClose }) {
  const icons = {
    success: CheckCircle,
    error: XCircle,
    warning: AlertTriangle,
    info: Info
  };

  const colors = {
    success: "bg-green-800 border-green-600 text-green-100",
    error: "bg-red-800 border-red-600 text-red-100", 
    warning: "bg-yellow-800 border-yellow-600 text-yellow-100",
    info: "bg-blue-800 border-blue-600 text-blue-100"
  };

  const Icon = icons[type];

  return (
    <div className={`${colors[type]} border-2 rounded-xl p-4 mb-4 flex items-start gap-3 animate-in fade-in duration-300`}>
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

export default function Dashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: "info",
      title: "Welcome!",
      message: "Welcome to your gaming dashboard. Start playing to earn rewards!"
    }
  ]);

  // Demo data state that updates every 10 seconds
  const [demoStats, setDemoStats] = useState({
    balance: 15750,
    gamesPlayed: 127,
    totalWinnings: 8945,
    winRate: 67.2
  });

  const [demoGameHistory, setDemoGameHistory] = useState([
    {
      gameName: "Rocket Crash",
      status: "completed",
      result: "win",
      amount: 250,
      createdAt: new Date(Date.now() - 30000)
    },
    {
      gameName: "Spin & Win",
      status: "completed", 
      result: "loss",
      amount: 100,
      createdAt: new Date(Date.now() - 120000)
    },
    {
      gameName: "Jackpot",
      status: "completed",
      result: "win",
      amount: 500,
      createdAt: new Date(Date.now() - 300000)
    }
  ]);

  const [demoTransactions, setDemoTransactions] = useState([
    {
      type: "deposit",
      amount: 1000,
      status: "completed",
      createdAt: new Date(Date.now() - 3600000)
    },
    {
      type: "withdrawal",
      amount: 500,
      status: "pending",
      createdAt: new Date(Date.now() - 7200000)
    },
    {
      type: "deposit", 
      amount: 2000,
      status: "completed",
      createdAt: new Date(Date.now() - 86400000)
    }
  ]);

  // Function to generate random demo data
  const generateRandomStats = () => {
    const balanceChange = Math.floor(Math.random() * 1000) - 500; // -500 to +500
    const gamesChange = Math.floor(Math.random() * 5); // 0 to 4
    const winningsChange = Math.floor(Math.random() * 500); // 0 to 500
    const winRateChange = (Math.random() * 4) - 2; // -2 to +2

    setDemoStats(prev => ({
      balance: Math.max(0, prev.balance + balanceChange),
      gamesPlayed: prev.gamesPlayed + gamesChange,
      totalWinnings: Math.max(0, prev.totalWinnings + winningsChange),
      winRate: Math.max(0, Math.min(100, prev.winRate + winRateChange))
    }));

    // Show balance update notification
    toast({
      title: "💰 Balance Updated",
      description: `Account balance: ₹${(Math.max(0, demoStats.balance + balanceChange)).toLocaleString()}`,
      variant: "default"
    });
  };

  const generateRandomGameHistory = () => {
    const games = ["Rocket Crash", "Spin & Win", "Jackpot", "Dice Roll", "Card Master"];
    const results = ["win", "loss"];
    const newGame = {
      gameName: games[Math.floor(Math.random() * games.length)],
      status: "completed",
      result: results[Math.floor(Math.random() * results.length)],
      amount: Math.floor(Math.random() * 500) + 50,
      createdAt: new Date()
    };

    setDemoGameHistory(prev => [newGame, ...prev.slice(0, 4)]);
  };

  const generateRandomTransaction = () => {
    const types = ["deposit", "withdrawal"];
    const statuses = ["completed", "pending", "completed"]; // More completed than pending
    const newTransaction = {
      type: types[Math.floor(Math.random() * types.length)],
      amount: Math.floor(Math.random() * 2000) + 100,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      createdAt: new Date()
    };

    setDemoTransactions(prev => [newTransaction, ...prev.slice(0, 9)]);
  };

  // Update demo data every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      generateRandomStats();
      
      // Add new game history every other update (20 seconds)
      if (Math.random() > 0.5) {
        generateRandomGameHistory();
        toast({
          title: "🎮 Game Update",
          description: "New game activity detected!",
          variant: "default"
        });
      }
      
      // Add new transaction occasionally (30% chance)
      if (Math.random() > 0.7) {
        generateRandomTransaction();
        toast({
          title: "💰 Transaction Update", 
          description: "New transaction recorded!",
          variant: "default"
        });
      }
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [toast]);

  // Redirect if not logged in
  useEffect(() => {
    if (!user && !isLoading) {
      window.location.href = "/auth";
    }
  }, [user, isLoading]);

  // Query for wallet balance (using same pattern as WalletSection)
  const { data: walletBalance } = useQuery({
    queryKey: ["walletBalance", user?.id],
    queryFn: async () => {
      try {
        const res = await apiRequest("GET", "/api/wallet/balance", {}, user?.token);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        return data;
      } catch (error) {
        console.log("Using demo balance");
        return { balance: demoStats.balance };
      }
    },
    enabled: !!user,
    retry: 1
  });

  // Query for user stats with better error handling
  const { data: userStats, error: statsError } = useQuery({
    queryKey: ["userStats", user?.id],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/user/stats', {}, user?.token);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        
        toast({
          title: "✅ Stats Updated",
          description: "Your statistics have been refreshed",
          variant: "default"
        });
        
        return data;
      } catch (error) {
        console.log("Using demo data - API not available");
        toast({
          title: "📊 Demo Mode Active",
          description: "Showing demo data with live updates",
          variant: "default"
        });
        
        setAlerts(prev => [...prev, {
          id: Date.now(),
          type: "info",
          title: "Demo Mode",
          message: "Currently showing demo data. Data updates every 10 seconds!"
        }]);
        
        // Return demo data
        return demoStats;
      }
    },
    enabled: !!user,
    retry: 1,
    retryDelay: 1000
  });

  // Query for game history with better error handling
  const { data: gameHistory, error: historyError } = useQuery({
    queryKey: ["gameHistory", user?.id],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/games/history', {}, user?.token);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        return data;
      } catch (error) {
        console.log("Using demo game history");
        return demoGameHistory;
      }
    },
    enabled: !!user,
    retry: 1
  });

  // Query for transaction history
  const { data: transactions } = useQuery({
    queryKey: ["transactions", user?.id],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', '/api/transactions/history', {}, user?.token);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        return data;
      } catch (error) {
        console.log("Using demo transactions");
        return demoTransactions;
      }
    },
    enabled: !!user,
  });

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const refreshBalance = async () => {
    try {
      await queryClient.invalidateQueries({ queryKey: ["walletBalance", user?.id] });
      toast({
        title: "🔄 Balance Refreshed",
        description: "Your account balance has been updated",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "❌ Refresh Failed",
        description: "Could not refresh balance data",
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="text-white">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <XCircle className="h-16 w-16 text-red-400 mx-auto" />
          <h2 className="text-2xl font-bold text-white">Access Required</h2>
          <p className="text-gray-300">Please log in to access your dashboard.</p>
          <Button 
            onClick={() => window.location.href = "/auth"}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-semibold"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              Welcome back, {user?.username || user?.email}!
            </h1>
            <p className="text-gray-300 mt-2">Ready to win big today?</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={refreshBalance}
              size="sm"
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Badge variant="outline" className="border-green-500 text-green-400">
              🟢 {walletBalance?.balance ? 'Live Data' : 'Demo Mode'}
            </Badge>
            <Badge variant="outline" className="border-yellow-500 text-yellow-400">
              Level {user?.level || 1}
            </Badge>
            {!walletBalance?.balance && (
              <Badge variant="outline" className="border-blue-500 text-blue-400 animate-pulse">
                📊 Auto-updating
              </Badge>
            )}
          </div>
        </div>

        {/* Alerts Section */}
        {alerts.length > 0 && (
          <div className="space-y-2">
            {alerts.map((alert) => (
              <AlertMessage
                key={alert.id}
                type={alert.type}
                title={alert.title}
                message={alert.message}
                onClose={() => removeAlert(alert.id)}
              />
            ))}
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Account Balance"
            value={`₹${(walletBalance?.balance || demoStats.balance || 0).toLocaleString()}`}
            description={`${walletBalance?.balance ? 'live balance' : 'demo mode'} • last updated ${new Date().toLocaleTimeString()}`}
            icon={Wallet}
            variant="success"
          />
          <StatCard
            title="Games Played"
            value={(userStats?.gamesPlayed || demoStats.gamesPlayed) || 0}
            description="total games"
            icon={Gamepad2}
            variant="info"
          />
          <StatCard
            title="Total Winnings"
            value={`₹${((userStats?.totalWinnings || demoStats.totalWinnings) || 0).toLocaleString()}`}
            description="lifetime winnings"
            icon={Trophy}
            variant="warning"
          />
          <StatCard
            title="Win Rate"
            value={`${((userStats?.winRate || demoStats.winRate) || 0)}%`}
            description="success rate"
            icon={TrendingUp}
            variant="success"
          />
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-1 grid w-full grid-cols-4">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="games" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Games
            </TabsTrigger>
            <TabsTrigger 
              value="wallet" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              Wallet
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black font-semibold text-white"
            >
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
              <CardHeader>
                <CardTitle className="text-white">Recent Activites</CardTitle>
              </CardHeader>
              <CardContent>
                {(transactions) && (transactions ).length > 0 ? (
                  <div className="space-y-4">
                    {(transactions ).slice(0, 10).map((transaction, index) => (
                      <div key={index} className="flex justify-between items-center py-3 border-b border-gray-700 last:border-0">
                        <div>
                          <p className="text-white font-medium">{transaction.type}</p>
                          <p className="text-gray-400 text-sm">{new Date(transaction.createdAt).toLocaleDateString()}</p>
                          <p className="text-gray-400 text-sm">{transaction.description}</p>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${transaction.type === 'deposit' ? 'text-green-400' : 'text-red-400'}`}>
                            {transaction.type === 'deposit' ? '+' : '-'}₹{transaction.amount}
                          </p>  
                          <Badge variant="outline" className={`text-xs ${
                            transaction.status === 'completed' ? 'border-green-500 text-green-400' : 
                            transaction.status === 'pending' ? 'border-yellow-500 text-yellow-400' :
                            'border-red-500 text-red-400'
                          }`}>
                            {transaction.status}
                          </Badge>
                          <Badge variant="outline" className={`text-xs  m-2 ${
                            transaction?.result === '1' ? 'border-green-500 text-green-400' : 
                            'border-red-500 text-red-400'
                          }`}>
                            {transaction?.result === '1' ? 'Win' : 'Loss'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <DollarSign className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No transactions yet</p>
                    <p className="text-gray-500 text-sm">Your transaction history will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="games" className="mt-6">
            <FeaturedGames />
          </TabsContent>
          
          <TabsContent value="wallet" className="mt-6">
            <WalletSection />
          </TabsContent>
          
          <TabsContent value="history" className="mt-6">
            <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 border-2 rounded-xl">
              <CardHeader>
                <CardTitle className="text-white">Transaction History</CardTitle>
              </CardHeader>
              <CardContent>
                {(transactions || demoTransactions) && (transactions || demoTransactions).length > 0 ? (
                  <div className="space-y-4">
                    {(transactions || demoTransactions).slice(0, 10).map((transaction, index) => (
                      <div key={index} className="flex justify-between items-center py-3 border-b border-gray-700 last:border-0">
                        <div>
                          <p className="text-white font-medium">{transaction.type}</p>
                          <p className="text-gray-400 text-sm">{new Date(transaction.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${transaction.type === 'deposit' ? 'text-green-400' : 'text-red-400'}`}>
                            {transaction.type === 'deposit' ? '+' : '-'}₹{transaction.amount}
                          </p>
                          <Badge variant="outline" className={`text-xs ${
                            transaction.status === 'completed' ? 'border-green-500 text-green-400' : 
                            transaction.status === 'pending' ? 'border-yellow-500 text-yellow-400' :
                            'border-red-500 text-red-400'
                          }`}>
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <DollarSign className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No transactions yet</p>
                    <p className="text-gray-500 text-sm">Your transaction history will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}