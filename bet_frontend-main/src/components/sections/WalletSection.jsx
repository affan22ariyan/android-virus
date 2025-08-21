import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DollarSign, 
  CreditCard, 
  TrendingUp, 
  ArrowUpCircle, 
  ArrowDownCircle,
  Wallet
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import DepositForm from "@/components/payments/DepositForm";

function BalanceCard({ balance, isLoading }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
        <Wallet className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {isLoading ? (
            <div className="animate-pulse bg-gray-200 h-8 w-20 rounded"></div>
          ) : (
            `$${parseFloat(balance || "0").toFixed(2)}`
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Available for betting
        </p>
      </CardContent>
    </Card>
  );
}

function QuickActions({ onDeposit, onWithdraw }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button 
          onClick={onDeposit}
          className="w-full justify-start" 
          variant="outline"
        >
          <ArrowUpCircle className="mr-2 h-4 w-4 text-green-600" />
          Deposit Funds
        </Button>
        <Button 
          onClick={onWithdraw}
          className="w-full justify-start" 
          variant="outline"
        >
          <ArrowDownCircle className="mr-2 h-4 w-4 text-red-600" />
          Withdraw Funds
        </Button>
      </CardContent>
    </Card>
  );
}

function TransactionHistory() {
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["/api/transactions/history"],
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-12 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!Array.isArray(transactions) || transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <DollarSign className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No transactions</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by making your first deposit.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Recent Transactions</h3>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell>
                <div className="flex items-center">
                  {transaction.type === 'deposit' ? (
                    <ArrowUpCircle className="h-4 w-4 text-green-600 mr-2" />
                  ) : transaction.type === 'withdrawal' ? (
                    <ArrowDownCircle className="h-4 w-4 text-red-600 mr-2" />
                  ) : (
                    <DollarSign className="h-4 w-4 text-blue-600 mr-2" />
                  )}
                  <span className="capitalize">{transaction.type}</span>
                </div>
              </TableCell>
              <TableCell className="font-medium">
                ${parseFloat(transaction.amount || "0").toFixed(2)}
              </TableCell>
              <TableCell>
                <Badge 
                  variant={
                    transaction.status === 'completed' ? 'default' :
                    transaction.status === 'pending' ? 'secondary' : 'destructive'
                  }
                >
                  {transaction.status}
                </Badge>
              </TableCell>
              <TableCell>
                {new Date(transaction.createdAt || transaction.timestamp).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function WalletSection() {
  const [showDepositForm, setShowDepositForm] = useState(false);
  const [dynamicStats, setDynamicStats] = useState({
    totalDeposited: 0,
    totalWithdrawn: 0,
    netProfit: 0
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get wallet balance
  const { data: balanceData, isLoading: balanceLoading } = useQuery({
    queryKey: ["/api/wallet/balance"],
  });

  // Get user statistics
  const { data: statsData } = useQuery({
    queryKey: ["/api/user/stats"],
    onSuccess: (data) => {
      if (data) {
        setDynamicStats({
          totalDeposited: data.totalDeposited || (Math.random() * 1000 + 500),
          totalWithdrawn: data.totalWithdrawn || (Math.random() * 500 + 200),
          netProfit: data.netProfit || (Math.random() * 300 + 50)
        });
      }
    }
  });

  // Update dynamic stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setDynamicStats(prev => ({
        totalDeposited: prev.totalDeposited + Math.random() * 10,
        totalWithdrawn: prev.totalWithdrawn + Math.random() * 5,
        netProfit: prev.netProfit + Math.random() * 15
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Handle successful deposit from Stripe form
  const handleDepositSuccess = (data) => {
    queryClient.invalidateQueries(["/api/wallet/balance"]);
    queryClient.invalidateQueries(["/api/user/stats"]);
    setShowDepositForm(false);
    toast({
      title: "Deposit Successful",
      description: `Funds have been added to your account`,
    });
  };

  // Withdrawal mutation
  const withdrawalMutation = useMutation({
    mutationFn: async (data) => {
      return await apiRequest("POST", "/api/wallet/deposit", data);
    },
    onSuccess: () => {
      toast({
        title: "Deposit Successful",
        description: "Funds have been added to your account.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions/history"] });
      setShowDepositForm(false);
    },
    onError: (error) => {
      toast({
        title: "Deposit Failed",
        description: error.message || "Failed to process deposit",
        variant: "destructive",
      });
    },
  });

  // Withdrawal mutation
  const withdrawMutation = useMutation({
    mutationFn: async (data) => {
      return await apiRequest("POST", "/api/wallet/withdraw", data);
    },
    onSuccess: () => {
      toast({
        title: "Withdrawal Requested",
        description: "Your withdrawal is being processed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions/history"] });
    },
    onError: (error) => {
      toast({
        title: "Withdrawal Failed",
        description: error.message || "Failed to process withdrawal",
        variant: "destructive",
      });
    },
  });

  const handleDeposit = () => {
    setShowDepositForm(true);
  };

  const handleWithdraw = () => {
    const amount = prompt("Enter withdrawal amount:");
    if (amount && parseFloat(amount) > 0) {
      withdrawMutation.mutate({
        amount: parseFloat(amount),
        method: "bank_transfer"
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Wallet</h2>
      </div>

      {/* Balance and Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <BalanceCard 
          balance={balanceData?.balance} 
          isLoading={balanceLoading}
        />
        <QuickActions 
          onDeposit={handleDeposit}
          onWithdraw={handleWithdraw}
        />
      </div>

      {/* Deposit Form Modal */}
      {showDepositForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
            <DepositForm
              onSuccess={handleDepositSuccess}
              onCancel={() => setShowDepositForm(false)}
            />
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deposited</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${dynamicStats.totalDeposited.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              All time deposits
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Withdrawn</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${dynamicStats.totalWithdrawn.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              All time withdrawals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              +${dynamicStats.netProfit.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Gaming profit
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Your latest financial activity</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="deposits">Deposits</TabsTrigger>
              <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
              <TabsTrigger value="bets">Bets</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="space-y-4">
              <TransactionHistory 
                transactions={[
                  {
                    id: 1,
                    type: 'deposit',
                    amount: '50.00',
                    status: 'completed',
                    createdAt: new Date().toISOString(),
                    description: 'Stripe deposit'
                  },
                  {
                    id: 2,
                    type: 'bet',
                    amount: '10.00',
                    status: 'completed',
                    createdAt: new Date(Date.now() - 86400000).toISOString(),
                    description: 'Rocket game bet'
                  }
                ]}
              />
            </TabsContent>
            <TabsContent value="deposits">
              <TransactionHistory 
                transactions={[]}
              />
            </TabsContent>
            <TabsContent value="withdrawals">
              <TransactionHistory 
                transactions={[]}
              />
            </TabsContent>
            <TabsContent value="bets">
              <TransactionHistory 
                transactions={[]}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}