import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { RotateCcw, DollarSign, Trophy, Star } from 'lucide-react';

export default function SpinWinGame() {
  const [betAmount, setBetAmount] = useState(10);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [rotation, setRotation] = useState(0);

  const { user } = useAuth();
  const { toast } = useToast();

  // Wheel segments with different colors and multipliers
  const segments = [
    { color: 'red', multiplier: 0, probability: 0.3, label: 'Lose' },
    { color: 'green', multiplier: 1.5, probability: 0.25, label: '1.5x' },
    { color: 'blue', multiplier: 2, probability: 0.2, label: '2x' },
    { color: 'purple', multiplier: 3, probability: 0.15, label: '3x' },
    { color: 'yellow', multiplier: 5, probability: 0.08, label: '5x' },
    { color: 'orange', multiplier: 10, probability: 0.02, label: '10x' },
  ];

  // Get user balance
  const { data: balanceData, isLoading: isBalanceLoading, error: balanceError } = useQuery({
    queryKey: ['wallet/balance'], // Consistent query key
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/wallet/balance');
      return res.json();
    },
    enabled: !!user,
    refetchInterval: 30000, // Poll every 30 seconds for real-time updates
    retry: 2, // Retry failed requests twice
  });

  // Spin wheel mutation
  const spinMutation = useMutation({
    mutationFn: async (betData) => {
      const res = await apiRequest('POST', '/api/games/spin-wheel', betData);
      return res.json();
    },
    onSuccess: (data) => {
      setResult(data);

      // Calculate rotation based on result
      const segmentAngle = 360 / segments.length;
      const resultIndex = segments.findIndex((s) => s.multiplier === data.multiplier);
      const targetRotation =
        resultIndex !== -1
          ? rotation + 360 * 5 + segmentAngle * resultIndex // 5 full spins + target
          : rotation + 360 * 5; // Fallback to avoid breaking animation

      setRotation(targetRotation);
      setIsSpinning(true);

      // Stop spinning after animation
      setTimeout(() => {
        setIsSpinning(false);
        queryClient.invalidateQueries(['wallet/balance']); // Consistent query key

        if (data.winAmount > 0) {
          toast({
            title: 'You Won!',
            description: `Congratulations! You won ₹${data.winAmount} with ${data.multiplier}x multiplier!`,
          });
        } else {
          toast({
            title: 'Better Luck Next Time',
            description: 'The wheel didn’t land in your favor this time.',
            variant: 'destructive',
          });
        }
      }, 3000);
    },
    onError: (error) => {
      setIsSpinning(false);
      toast({
        title: 'Spin Failed',
        description: error.message || 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleSpin = () => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please login to play Spin & Win',
        variant: 'destructive',
      });
      return;
    }

    if (betAmount < 1) {
      toast({
        title: 'Invalid Bet',
        description: 'Minimum bet is ₹1',
        variant: 'destructive',
      });
      return;
    }

    if (balanceData?.balance < betAmount) {
      toast({
        title: 'Insufficient Balance',
        description: `You need at least ₹${betAmount} to place this bet.`,
        variant: 'destructive',
      });
      return;
    }

    if (isSpinning || spinMutation.isPending) return;

    spinMutation.mutate({ betAmount });
  };

  // Handle balance error
  useEffect(() => {
    if (balanceError) {
      toast({
        title: 'Balance Fetch Failed',
        description: 'Unable to fetch your balance. Please try again later.',
        variant: 'destructive',
      });
    }
  }, [balanceError, toast]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-black p-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-4xl font-bold text-white flex items-center justify-center">
            <RotateCcw className="mr-3 h-8 w-8 text-yellow-400" />
            Spin & Win
          </h1>
          <p className="text-gray-300">Spin the wheel of fortune and win big prizes!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Wheel Display */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800/80 border-slate-700 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center justify-center p-8">
                  {/* Wheel Container */}
                  <div className="relative w-80 h-80">
                    {/* Pointer */}
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-10">
                      <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-b-[30px] border-l-transparent border-r-transparent border-b-yellow-400 drop-shadow-lg"></div>
                    </div>

                    {/* Wheel */}
                    <div
                      className="w-full h-full rounded-full border-4 border-yellow-400 shadow-2xl relative overflow-hidden"
                      style={{
                        transform: `rotate(${rotation}deg)`,
                        transition: isSpinning ? 'transform 3s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none',
                      }}
                    >
                      {/* Wheel segments */}
                      {segments.map((segment, index) => {
                        const angle = 360 / segments.length;
                        const rotation = angle * index;
                        const segmentColor =
                          segment.color === 'red'
                            ? '#ef4444'
                            : segment.color === 'green'
                            ? '#22c55e'
                            : segment.color === 'blue'
                            ? '#3b82f6'
                            : segment.color === 'purple'
                            ? '#a855f7'
                            : segment.color === 'yellow'
                            ? '#eab308'
                            : '#f97316';

                        return (
                          <div
                            key={index}
                            className="absolute w-full h-full"
                            style={{
                              transform: `rotate(${rotation}deg)`,
                              clipPath: `polygon(50% 50%, 50% 0%, ${50 + Math.sin((Math.PI * angle) / 180) * 50}% ${50 - Math.cos((Math.PI * angle) / 180) * 50}%)`,
                            }}
                          >
                            <div className="w-full h-full relative" style={{ backgroundColor: segmentColor }}>
                              {/* Segment text */}
                              <div
                                className="absolute text-white font-bold text-lg flex items-center justify-center"
                                style={{
                                  top: '20%',
                                  left: '50%',
                                  transform: `translate(-50%, -50%) rotate(${angle / 2}deg)`,
                                  width: '100px',
                                  height: '40px',
                                }}
                              >
                                {segment.label}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* Center circle */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-yellow-400 rounded-full border-4 border-white shadow-lg z-20 flex items-center justify-center">
                        <Star className="w-6 h-6 text-yellow-800" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Result Display */}
                {result && !isSpinning && (
                  <div className="mt-6 text-center">
                    <div className="text-2xl font-bold text-white mb-2">
                      {result.winAmount > 0 ? '🎉 Winner!' : '😔 Try Again'}
                    </div>
                    <div className="text-lg text-gray-300">Multiplier: {result.multiplier}x</div>
                    {result.winAmount > 0 && (
                      <div className="text-xl font-bold text-green-400">Won: ₹{result.winAmount}</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Betting Panel */}
          <div className="space-y-6">
            {/* User Balance */}
            {user && (
              <Card className="bg-slate-800/80 border-slate-700">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white flex items-center">
                    <DollarSign className="mr-2 h-5 w-5" />
                    Balance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isBalanceLoading ? (
                    <div className="text-gray-300">Loading balance...</div>
                  ) : balanceError ? (
                    <div className="text-red-400">Error fetching balance</div>
                  ) : (
                    <div className="text-2xl font-bold text-green-400">₹{balanceData?.balance?.toFixed(2) || '0.00'}</div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Betting Controls */}
            <Card className="bg-slate-800/80 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Place Bet</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-gray-300 mb-2 block">Bet Amount (₹)</label>
                  <Input
                    type="number"
                    value={betAmount}
                    onChange={(e) => setBetAmount(Number(e.target.value))}
                    min="1"
                    max={Math.min(balanceData?.balance || 10000, 10000)} // Limit to balance or max
                    className="bg-slate-700 border-slate-600 text-white"
                    disabled={isSpinning || isBalanceLoading || !!balanceError}
                  />
                </div>

                <Button
                  onClick={handleSpin}
                  disabled={isSpinning || spinMutation.isPending || isBalanceLoading || !!balanceError}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  {isSpinning ? 'Spinning...' : 'Spin the Wheel'}
                </Button>
              </CardContent>
            </Card>

            {/* Prize Table */}
            <Card className="bg-slate-800/80 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Trophy className="mr-2 h-5 w-5" />
                  Prize Table
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {segments.map((segment, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{
                            backgroundColor:
                              segment.color === 'red'
                                ? '#ef4444'
                                : segment.color === 'green'
                                ? '#22c55e'
                                : segment.color === 'blue'
                                ? '#3b82f6'
                                : segment.color === 'purple'
                                ? '#a855f7'
                                : segment.color === 'yellow'
                                ? '#eab308'
                                : '#f97316',
                          }}
                        ></div>
                        <span className="text-gray-300">{segment.label}</span>
                      </div>
                      <div className="text-yellow-400">{segment.multiplier === 0 ? 'Lose' : `${segment.multiplier}x`}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Game Rules */}
        <Card className="mt-8 bg-slate-800/80 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">How to Play</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-300">
              <div>
                <h4 className="font-semibold text-white mb-2">1. Place Your Bet</h4>
                <p>Choose your bet amount and click "Spin the Wheel" to start playing.</p>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">2. Watch the Wheel</h4>
                <p>The wheel will spin and land on one of the colored segments with different multipliers.</p>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">3. Win or Lose</h4>
                <p>If the wheel lands on a multiplier, you win your bet × that multiplier. Red segments mean you lose your bet.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}