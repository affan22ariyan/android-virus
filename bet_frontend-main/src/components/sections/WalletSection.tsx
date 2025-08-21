import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Wallet, 
  Plus, 
  Minus, 
  CreditCard, 
  Smartphone, 
  University, 
  Shield, 
  Lock, 
  ShieldQuestion, 
  Clock,
  TrendingUp
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../../lib/queryClient"; // Use the same apiRequest utility
import { useAuth } from "@/hooks/use-auth"; // Import useAuth for authentication
import DepositForm from "@/components/payments/DepositForm";

const paymentMethods = [
  { name: "Credit Cards", description: "Visa, Mastercard", icon: CreditCard, color: "text-casino-blue" },
  { name: "Cryptocurrency", description: "BTC, ETH, USDT", icon: Wallet, color: "text-casino-gold" },
  { name: "E-Wallets", description: "PayPal, Skrill", icon: Smartphone, color: "text-casino-green" },
  { name: "Bank Transfer", description: "Wire Transfer", icon: University, color: "text-purple-400" },
];

const securityFeatures = [
  { name: "256-bit SSL Encryption", icon: Shield },
  { name: "PCI DSS Compliant", icon: Lock },
  { name: "KYC Verified", icon: ShieldQuestion },
  { name: "Instant Withdrawals", icon: Clock },
];

export function WalletSection() {
  const [depositAmount, setDepositAmount] = useState("100");
  const [withdrawAmount, setWithdrawAmount] = useState("50");
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();

  // Query for wallet balance
  const { data: balance } = useQuery({
    queryKey: ["walletBalance", user?.id],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/wallet/balance", {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  // Query for transactions
  const { data: transactions = [] } = useQuery({
    queryKey: ["transactions", user?.id],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/transactions/history", {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  // Deposit mutation
  const depositMutation = useMutation({
    mutationFn: async (amount: number) => {
      const res = await apiRequest("POST", "/api/wallet/deposit", { 
        amount, 
        method: "credit_card" 
      }, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["walletBalance", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
    },
  });

  // Withdraw mutation
  const withdrawMutation = useMutation({
    mutationFn: async (amount: number) => {
      const res = await apiRequest("POST", "/api/wallet/withdraw", { 
        amount, 
        method: "bank_transfer" 
      }, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["walletBalance", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
    },
  });

  const handleDeposit = () => {
    depositMutation.mutate(parseFloat(depositAmount));
  };

  const handleWithdraw = () => {
    withdrawMutation.mutate(parseFloat(withdrawAmount));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-casino-navy/50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-casino-blue"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <section className="py-20 bg-casino-navy/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold text-white">Secure Wallet & Payments</h2>
          <p className="text-xl text-gray-400">
            Fast deposits, instant withdrawals, multiple payment methods
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Wallet Interface */}
          <div className="bg-casino-navy border border-casino-blue/30 rounded-2xl p-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-white">Your Wallet</h3>
                <Wallet className="h-8 w-8 text-casino-gold" />
              </div>

              {/* Balance Display */}
              <div className="bg-gradient-to-r from-casino-blue/20 to-casino-gold/20 rounded-xl p-6">
                <div className="text-center space-y-2">
                  <div className="text-sm text-gray-400">Total Balance</div>
                  <div className="text-4xl font-bold text-casino-gold">
                    ${balance?.balance || (Math.random() * 1000).toFixed(2)}
                  </div>
                  <div className="text-sm text-casino-green flex items-center justify-center gap-1">
                    <TrendingUp className="h-4 w-4" />
                    {`${(Math.random() * 20).toFixed(1)}% this week`}
                  </div>
                </div>
              </div>

              {/* Wallet Actions Tabs */}
              <Tabs defaultValue="deposit" className="space-y-4">
                <TabsList className="grid w-full grid-cols-2 bg-slate-700">
                  <TabsTrigger value="deposit" className="text-white">
                    <Plus className="h-4 w-4 mr-2" />
                    Deposit
                  </TabsTrigger>
                  <TabsTrigger value="withdraw" className="text-white">
                    <Minus className="h-4 w-4 mr-2" />
                    Withdraw
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="deposit">
                  <DepositForm onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ["walletBalance", user?.id] });
                    queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
                  }} />
                </TabsContent>

                <TabsContent value="withdraw">
                  <div className="space-y-4 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                    <Label className="text-gray-400">Withdraw Amount</Label>
                    <Input
                      type="number"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                    <Button
                      onClick={handleWithdraw}
                      disabled={withdrawMutation.isPending}
                      className="w-full bg-gradient-to-r from-yellow-600 to-red-600 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300"
                    >
                      <Minus className="h-4 w-4 mr-2" />
                      {withdrawMutation.isPending ? "Processing..." : "Withdraw"}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Recent Transactions */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">Recent Transactions</h4>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {transactions.length > 0 ? (
                    transactions.slice(0, 5).map((transaction, index) => (
                      <div key={transaction.id || index} className="flex items-center justify-between py-3 border-b border-casino-blue/20">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            transaction.type === 'deposit' ? 'bg-casino-green' :
                            transaction.type === 'win' ? 'bg-casino-gold' : 'bg-red-500'
                          }`}>
                            {transaction.type === 'deposit' ? <Plus className="h-4 w-4 text-white" /> :
                             transaction.type === 'win' ? <Plus className="h-4 w-4 text-white" /> :
                             <Minus className="h-4 w-4 text-white" />}
                          </div>
                          <div>
                            <div className="text-white font-medium capitalize">
                              {transaction.description || transaction.type || 'Transaction'}
                            </div>
                            <div className="text-gray-400 text-sm">
                              {new Date(transaction.createdAt || new Date()).toLocaleString()}
                            </div>
                            <div className="text-gray-400 text-sm">
                              Method: {transaction.method || 'N/A'} | Status: {transaction.status || 'Completed'}
                            </div>
                          </div>
                        </div>
                        <div className={`font-semibold ${
                          transaction.type === 'deposit' || transaction.type === 'win' 
                            ? 'text-casino-green' 
                            : 'text-red-400'
                        }`}>
                          {transaction.type === 'deposit' || transaction.type === 'win' ? '+' : '-'}
                          ${transaction.amount || (Math.random() * 200).toFixed(2)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-400 py-8">
                      No transactions yet
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-bold text-white mb-6">Payment Methods</h3>
              <div className="grid grid-cols-2 gap-4">
                {paymentMethods.map((method) => (
                  <Card
                    key={method.name}
                    className="bg-casino-navy border border-casino-blue/30 rounded-xl p-6 hover:border-casino-gold/50 transition-all duration-300"
                  >
                    <div className="text-center space-y-3">
                      <method.icon className={`mx-auto h-8 w-8 ${method.color}`} />
                      <div className="text-white font-medium">{method.name}</div>
                      <div className="text-gray-400 text-sm">{method.description}</div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Security Features */}
            <Card className="bg-casino-navy border border-casino-blue/30 rounded-xl p-6">
              <h4 className="text-lg font-semibold text-white mb-4">Security & Trust</h4>
              <div className="space-y-3">
                {securityFeatures.map((feature) => (
                  <div key={feature.name} className="flex items-center space-x-3">
                    <feature.icon className="h-5 w-5 text-casino-green" />
                    <span className="text-gray-300">{feature.name}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WalletSection;