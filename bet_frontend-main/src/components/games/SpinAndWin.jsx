import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const wheelSegments = [
  { color: 'red', multiplier: 0, probability: 0.4, bgColor: 'bg-red-500' },
  { color: 'green', multiplier: 2, probability: 0.3, bgColor: 'bg-green-500' },
  { color: 'blue', multiplier: 5, probability: 0.2, bgColor: 'bg-blue-500' },
  { color: 'gold', multiplier: 10, probability: 0.08, bgColor: 'bg-yellow-500' },
  { color: 'purple', multiplier: 50, probability: 0.02, bgColor: 'bg-purple-500' },
];

export default function SpinAndWin() {
  const [betAmount, setBetAmount] = useState("50");
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const spinMutation = useMutation({
    mutationFn: async (betAmount) => {
      const res = await apiRequest("POST", "/api/games/spin/bet", { betAmount });
      return await res.json();
    },
    onSuccess: (result) => {
      setLastResult(result);
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      
      if (result.winAmount > 0) {
        toast({
          title: "Winner!",
          description: `You won $${result.winAmount.toFixed(2)} with ${result.multiplier}x multiplier!`,
        });
      } else {
        toast({
          title: "Try Again",
          description: "Better luck next time!",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Spin Failed",
        description: error.message || "Failed to spin the wheel",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setTimeout(() => setIsSpinning(false), 3000);
    },
  });

  const handleSpin = () => {
    const betAmountNum = parseFloat(betAmount);
    
    if (betAmountNum <= 0) {
      toast({
        title: "Invalid Bet",
        description: "Bet amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }
    
    setIsSpinning(true);
    spinMutation.mutate(betAmountNum);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">🎡 Spin & Win</h1>
        <p className="text-gray-600">Spin the wheel of fortune and win big!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div className="relative w-64 h-64 mx-auto">
                <div
                  className={`w-full h-full rounded-full border-8 border-gray-300 relative overflow-hidden ${
                    isSpinning ? 'animate-spin' : ''
                  }`}
                  style={{ animationDuration: isSpinning ? '3s' : '0s' }}
                >
                  {wheelSegments.map((segment, index) => (
                    <div
                      key={segment.color}
                      className={`absolute ${segment.bgColor} flex items-center justify-center text-white font-bold`}
                      style={{
                        width: '50%',
                        height: '50%',
                        transformOrigin: 'right bottom',
                        transform: `rotate(${index * 72}deg)`,
                        clipPath: 'polygon(100% 100%, 0% 100%, 50% 0%)',
                      }}
                    >
                      <span className="text-sm transform -rotate-45">
                        {segment.multiplier}x
                      </span>
                    </div>
                  ))}
                </div>
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-black z-10"></div>
              </div>
              
              {lastResult && (
                <div className="space-y-2">
                  <div className="text-lg font-semibold">Last Result:</div>
                  <div className={`text-2xl font-bold ${lastResult.winAmount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {lastResult.multiplier}x Multiplier
                  </div>
                  <div className="text-lg">
                    {lastResult.winAmount > 0 
                      ? `Won $${lastResult.winAmount.toFixed(2)}!`
                      : 'No win this time'
                    }
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <div>
              <Label htmlFor="bet-amount">Bet Amount ($)</Label>
              <Input
                id="bet-amount"
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                disabled={isSpinning}
                min="1"
                step="0.01"
              />
            </div>

            <Button
              onClick={handleSpin}
              disabled={isSpinning || spinMutation.isPending}
              className="w-full"
              size="lg"
            >
              {isSpinning ? "Spinning..." : "Spin the Wheel!"}
            </Button>

            <div className="space-y-2">
              <div className="text-sm font-semibold">Winning Odds:</div>
              {wheelSegments.map((segment) => (
                <div key={segment.color} className="flex justify-between text-sm">
                  <span className={`px-2 py-1 rounded text-white ${segment.bgColor}`}>
                    {segment.multiplier}x
                  </span>
                  <span>{(segment.probability * 100).toFixed(1)}% chance</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}