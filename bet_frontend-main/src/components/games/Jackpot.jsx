import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/use-websocket";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Star, Trophy, Coins, Crown, TrendingUp, Users, Timer, Zap } from "lucide-react";

export default function Jackpot() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [betAmount, setBetAmount] = useState(10);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameState, setGameState] = useState({
    totalPot: 177927.32,
    miniBet: 1184.06,
    majorBet: 12042.61,
    grandBet: 177927.32,
    participants: [],
    isActive: true,
    countdown: 30,
  });

  // Jackpot tiers
  const jackpotTiers = [
    { name: "MINI", amount: gameState.miniBet, color: "bg-green-500", textColor: "text-green-500", icon: Star, multiplier: "5x" },
    { name: "MAJOR", amount: gameState.majorBet, color: "bg-blue-500", textColor: "text-blue-500", icon: Trophy, multiplier: "25x" },
    { name: "GRAND", amount: gameState.grandBet, color: "bg-yellow-500", textColor: "text-yellow-500", icon: Crown, multiplier: "100x" },
  ];

  // Fetch user balance
  const { data: balanceData, isLoading: isBalanceLoading, error: balanceError } = useQuery({
    queryKey: ["wallet/balance"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/wallet/balance");
      return await res.json();
    },
    enabled: !!user,
    refetchInterval: 30000, // Poll every 30 seconds
    retry: 2,
  });

  // Fetch jackpot state
  const { data: jackpotData, isLoading: isJackpotLoading, error: jackpotError } = useQuery({
    queryKey: ["games/jackpot/state"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/games/jackpot/state");
      return await res.json();
    },
    refetchInterval: 5000, // Poll every 5 seconds as fallback
    retry: 2,
  });

  // Place bet mutation
  const placeBetMutation = useMutation({
    mutationFn: async (amount) => {
      const res = await apiRequest("POST", "/api/games/jackpot/bet", { betAmount: amount });
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Bet Placed!",
        description: `$${betAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })} added to jackpot pool`,
      });
      queryClient.invalidateQueries({ queryKey: ["games/jackpot/state"] });
      queryClient.invalidateQueries({ queryKey: ["wallet/balance"] });
    },
    onError: (error) => {
      toast({
        title: "Bet Failed",
        description: error.message || "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    },
  });

  // WebSocket connection for real-time updates
  const { isConnected, sendMessage } = useWebSocket((message) => {
    if (message.type === "jackpot_update") {
      setGameState(message.data);
      setTimeLeft(message.data.countdown);
    } else if (message.type === "jackpot_winner") {
      toast({
        title: "🎉 Jackpot Winner!",
        description: `Player won $${message.data.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} in ${message.data.tier} tier!`,
      });
      setGameState(message.data.newState);
      setTimeLeft(message.data.newState.countdown);
      queryClient.invalidateQueries({ queryKey: ["wallet/balance"] });
    }
  });

  // Update game state from server
  useEffect(() => {
    if (jackpotData) {
      setGameState(jackpotData);
      setTimeLeft(jackpotData.countdown);
    }
  }, [jackpotData]);

  // Synchronize client-side timer with server
  useEffect(() => {
    if (gameState.isActive) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Avoid negative countdown; rely on WebSocket for reset
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState.isActive]);

  // Handle balance and jackpot errors
  useEffect(() => {
    if (balanceError) {
      toast({
        title: "Balance Fetch Failed",
        description: "Unable to fetch your balance. Please try again later.",
        variant: "destructive",
      });
    }
    if (jackpotError) {
      toast({
        title: "Jackpot Data Fetch Failed",
        description: "Unable to fetch jackpot data. Please try again later.",
        variant: "destructive",
      });
    }
  }, [balanceError, jackpotError, toast]);

  const handlePlaceBet = () => {
    if (!user) {
      toast({
        title: "Please Login",
        description: "You need to be logged in to place bets",
        variant: "destructive",
      });
      return;
    }

    if (betAmount < 1) {
      toast({
        title: "Invalid Bet",
        description: "Minimum bet is $1",
        variant: "destructive",
      });
      return;
    }

    if (balanceData?.balance < betAmount) {
      toast({
        title: "Insufficient Balance",
        description: `You need at least $${betAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })} to place this bet.`,
        variant: "destructive",
      });
      return;
    }

    if (!gameState.isActive) {
      toast({
        title: "Jackpot Inactive",
        description: "The jackpot is currently inactive. Please wait for the next round.",
        variant: "destructive",
      });
      return;
    }

    placeBetMutation.mutate(betAmount);
  };

  const predefinedBets = [1, 5, 10, 25, 50, 100];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-black p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent">
            🎰 BANGLA WIN JACKPOT ⭐
          </h1>
          <p className="text-slate-300 text-lg">Join the ultimate jackpot experience! Progressive prizes growing every second.</p>
        </div>

        {/* Balance Display */}
        {user && (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Coins className="h-6 w-6 mr-2 text-yellow-500" />
                Your Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isBalanceLoading ? (
                <div className="text-slate-300">Loading balance...</div>
              ) : balanceError ? (
                <div className="text-red-400">Error fetching balance</div>
              ) : (
                <div className="text-2xl font-bold text-green-400">
                  ${balanceData?.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Main Jackpot Display */}
        <Card className="bg-gradient-to-r from-purple-900/50 via-blue-900/50 to-purple-900/50 border-yellow-500/50">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center space-x-4">
              <Crown className="h-12 w-12 text-yellow-500" />
              <CardTitle className="text-4xl font-bold text-white">JACKPOT POOLS</CardTitle>
              <Crown className="h-12 w-12 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent>
            {isJackpotLoading ? (
              <div className="text-slate-300 text-center">Loading jackpot data...</div>
            ) : jackpotError ? (
              <div className="text-red-400 text-center">Error loading jackpot data</div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {jackpotTiers.map((tier) => (
                    <Card key={tier.name} className={`${tier.color}/20 border-2 border-${tier.color.split("-")[1]}-500/50`}>
                      <CardContent className="p-6 text-center">
                        <tier.icon className={`h-8 w-8 ${tier.textColor} mx-auto mb-2`} />
                        <h3 className="text-2xl font-bold text-white mb-1">{tier.name}</h3>
                        <p className={`text-3xl font-bold ${tier.textColor}`}>
                          ${tier.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </p>
                        <Badge className={tier.color}>{tier.multiplier}</Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Timer and Progress */}
                <div className="bg-slate-800/50 rounded-lg p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Timer className="h-5 w-5 text-yellow-500" />
                      <span className="text-white font-medium">Next Draw In:</span>
                    </div>
                    <div className="text-2xl font-bold text-yellow-500">
                      {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
                    </div>
                  </div>
                  <Progress value={(30 - timeLeft) / 30 * 100} className="h-3" />
                </div>

                {/* Participants */}
                <div className="bg-slate-800/50 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-bold text-lg flex items-center">
                      <Users className="h-5 w-5 mr-2" />
                      Active Players ({gameState.participants?.length || 0})
                    </h3>
                    <div className="flex items-center text-green-400">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      {(gameState.totalPot / (gameState.totalPot * 0.875)).toFixed(1)}% this round
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {gameState.participants.slice(0, 8).map((player, i) => (
                      <div key={i} className="bg-slate-700/50 p-3 rounded flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                          {player.username?.[0]?.toUpperCase() || String.fromCharCode(65 + i)}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{player.username || `Player ${i + 1}`}</p>
                          <p className="text-slate-400 text-xs">${player.betAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
                        </div>
                      </div>
                    ))}
                    {gameState.participants.length < 8 &&
                      Array.from({ length: 8 - gameState.participants.length }).map((_, i) => (
                        <div key={`placeholder-${i}`} className="bg-slate-700/50 p-3 rounded flex items-center space-x-2 opacity-50">
                          <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            ?
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">Awaiting Player</p>
                            <p className="text-slate-400 text-xs">$0.00</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Betting Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Coins className="h-6 w-6 mr-2 text-yellow-500" />
                Place Your Bet
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Quick bet buttons */}
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">Quick Bet</label>
                <div className="grid grid-cols-3 gap-2">
                  {predefinedBets.map((amount) => (
                    <Button
                      key={amount}
                      variant={betAmount === amount ? "default" : "outline"}
                      onClick={() => setBetAmount(amount)}
                      disabled={isBalanceLoading || balanceError || !gameState.isActive}
                      className={
                        betAmount === amount
                          ? "bg-purple-600 hover:bg-purple-700"
                          : "border-slate-600 text-slate-300 hover:bg-slate-700"
                      }
                    >
                      ${amount}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Custom amount */}
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">Custom Amount</label>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={betAmount}
                  onChange={(e) => setBetAmount(Number(e.target.value))}
                  max={balanceData?.balance || 1000} // Limit to balance
                  className="bg-slate-700 border-slate-600 text-white"
                  placeholder="Enter bet amount"
                  disabled={isBalanceLoading || balanceError || !gameState.isActive}
                />
              </div>

              <Button
                onClick={handlePlaceBet}
                disabled={placeBetMutation.isPending || isBalanceLoading || balanceError || !user || !gameState.isActive}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {placeBetMutation.isPending ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Placing Bet...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Zap className="h-4 w-4 mr-2" />
                    Join Jackpot - ${betAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                )}
              </Button>

              {!user && (
                <p className="text-center text-slate-400 text-sm">Please login to participate in the jackpot</p>
              )}
            </CardContent>
          </Card>

          {/* Game Rules */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">How to Play</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    1
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Place Your Bet</h4>
                    <p className="text-slate-400 text-sm">Choose your bet amount and join the jackpot pool</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Wait for Draw</h4>
                    <p className="text-slate-400 text-sm">Every 30 seconds, a random winner is selected</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    3
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Win Big</h4>
                    <p className="text-slate-400 text-sm">Higher bets increase your winning probability</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 p-4 rounded-lg border border-yellow-500/30">
                <h4 className="text-yellow-400 font-bold mb-2">🎯 Pro Tips</h4>
                <ul className="text-slate-300 text-sm space-y-1">
                  <li>• Larger bets increase your winning probability</li>
                  <li>• Jackpots grow with every bet placed</li>
                  <li>• Winners take the entire pot for their tier</li>
                  <li>• Multiple winners share the prize pool</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}