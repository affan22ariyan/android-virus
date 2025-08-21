// src/components/Lottery.js
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useWebSocket } from '../../hooks/use-websocket';
import { useAuth } from '../../hooks/use-auth';
import { useIsMobile } from '../../hooks/use-mobile';
import { useToast } from '../../hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const Lottery = () => {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [betAmount, setBetAmount] = useState('');
  const [jackpot, setJackpot] = useState(10000);
  const [result, setResult] = useState({
    draw: [],
    matches: 0,
    payout: 0,
    win: false
  });
  const [countdown, setCountdown] = useState(300);
  const [gameState, setGameState] = useState('waiting'); // waiting, selecting, drawing, results

  // Fetch user balance
  const { data: balanceData, refetch: refetchBalance } = useQuery({
    queryKey: ['api/wallet/balance'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/wallet/balance');
      return res.json();
    },
    enabled: !!user,
  });

  const balance = balanceData?.balance || 0;

  // Handle WebSocket messages
  useEffect(() => {
    if (lastMessage) {
      if (lastMessage.type === 'lottery_bet') {
        setGameState('waiting');
        toast({ 
          title: 'Ticket purchased!', 
          description: `Good luck with numbers: ${lastMessage.numbers.join(', ')}` 
        });
      } else if (lastMessage.type === 'lottery_update') {
        setGameState('drawing');
        setJackpot(lastMessage.jackpot);
        const win = lastMessage.winners?.find((w) => w.userId === user?.id);
        setResult({
          draw: lastMessage.draw || [],
          matches: win?.matches || 0,
          payout: win?.payout || 0,
          win: !!win
        });
        refetchBalance();
        setCountdown(300);
        setGameState('results');
        setTimeout(() => {
          setGameState('selecting');
          setSelectedNumbers([]);
        }, 10000);
      } else if (lastMessage.type === 'error') {
        toast({ 
          title: 'Error', 
          description: lastMessage.message, 
          variant: 'destructive' 
        });
      }
    }
  }, [lastMessage, user]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (gameState === 'waiting') {
            setGameState('selecting');
          }
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState]);

  // Place bet mutation
  const buyTicketMutation = useMutation({
    mutationFn: async (ticketData) => {
      const res = await apiRequest('POST', '/api/games/lottery/bet', ticketData);
      return res.json();
    },
    onSuccess: () => {
      refetchBalance();
    },
    onError: (error) => {
      toast({ 
        title: 'Purchase failed', 
        description: error.message, 
        variant: 'destructive' 
      });
    }
  });

  const toggleNumber = (num) => {
    if (gameState !== 'selecting') return;
    
    setSelectedNumbers((prev) =>
      prev.includes(num) 
        ? prev.filter((n) => n !== num) 
        : prev.length < 6 
          ? [...prev, num] 
          : prev
    );
  };

  const handleBuy = async () => {
    const amount = parseFloat(betAmount);
    
    if (!amount || amount < 1) {
      toast({
        title: 'Invalid amount',
        description: 'Minimum ticket cost is ₹1',
        variant: 'destructive'
      });
      return;
    }
    
    if (amount > balance) {
      toast({
        title: 'Insufficient balance',
        description: 'You don\'t have enough funds',
        variant: 'destructive'
      });
      return;
    }
    
    if (selectedNumbers.length !== 6) {
      toast({
        title: 'Invalid selection',
        description: 'Please select exactly 6 numbers',
        variant: 'destructive'
      });
      return;
    }

    buyTicketMutation.mutate({
      userId: user?.id,
      betAmount: amount,
      numbers: selectedNumbers
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderNumberButton = (num) => {
    const isSelected = selectedNumbers.includes(num);
    const isDrawn = result.draw.includes(num);
    const isMatch = isSelected && isDrawn;
    
    let className = "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ";
    
    if (gameState === 'results') {
      if (isMatch) {
        className += "bg-green-500 text-white scale-110";
      } else if (isDrawn) {
        className += "bg-blue-500 text-white";
      } else if (isSelected) {
        className += "bg-yellow-400 text-black";
      } else {
        className += "bg-gray-700";
      }
    } else {
      className += isSelected 
        ? "bg-yellow-400 text-black hover:bg-yellow-500" 
        : "bg-gray-700 hover:bg-gray-600";
    }
    
    return (
      <button
        key={num}
        onClick={() => toggleNumber(num)}
        className={className}
        disabled={!user || gameState !== 'selecting'}
        aria-label={`Number ${num}`}
      >
        {num}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-900 to-gray-900 text-white p-4">
      <div className="container mx-auto max-w-6xl">
        <Card className="bg-gray-800/90 border-gray-700">
          <CardHeader>
            <CardTitle className="text-2xl md:text-3xl text-center text-yellow-300">
              National Lottery
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Main game area */}
              <div className="lg:w-3/4">
                {/* Jackpot display */}
                <div className="text-center mb-6">
                  <div className="text-sm text-gray-400 mb-1">Current Jackpot</div>
                  <div className="text-3xl md:text-4xl font-bold text-yellow-400 animate-pulse">
                    ₹{jackpot.toLocaleString()}
                  </div>
                </div>

                {/* Countdown timer with progress bar */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <Badge variant={gameState === 'selecting' ? 'default' : 'secondary'}>
                      {gameState === 'selecting' ? 'Selecting Numbers' : 
                       gameState === 'drawing' ? 'Drawing...' : 
                       gameState === 'results' ? 'Results' : 'Waiting for next draw'}
                    </Badge>
                    <div className="text-lg">
                      Time left: <span className="text-blue-400">{formatTime(countdown)}</span>
                    </div>
                  </div>
                  <Progress 
                    value={(300 - countdown) / 300 * 100} 
                    className="h-2 bg-gray-700"
                  />
                </div>

                {/* Lottery numbers grid */}
                <div className="grid grid-cols-7 sm:grid-cols-10 gap-2 mb-6">
                  {Array.from({ length: 49 }, (_, i) => i + 1).map(renderNumberButton)}
                </div>

                {/* Results display */}
                {gameState === 'results' && (
                  <div className={`text-center p-4 rounded-lg mb-6 ${
                    result.win ? 'bg-green-900/50' : 'bg-red-900/50'
                  }`}>
                    <div className="text-xl font-bold">
                      {result.win 
                        ? `You matched ${result.matches} numbers!` 
                        : 'No winning numbers this time'}
                    </div>
                    {result.win && (
                      <div className="text-2xl text-yellow-400 mt-2">
                        Won: ₹{result.payout.toFixed(2)}
                      </div>
                    )}
                    <div className="mt-2 text-sm text-gray-300">
                      Winning numbers: {result.draw.join(', ')}
                    </div>
                  </div>
                )}

                {/* Selected numbers */}
                {selectedNumbers.length > 0 && (
                  <div className="bg-gray-700/50 p-3 rounded-lg mb-6">
                    <div className="text-sm text-gray-400 mb-1">Your numbers:</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedNumbers.sort((a,b) => a-b).map(num => (
                        <Badge key={num} variant="default" className="text-sm">
                          {num}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Controls sidebar */}
              <div className="lg:w-1/4">
                <Card className="bg-gray-700/50 border-gray-600">
                  <CardHeader>
                    <CardTitle className="text-lg">Ticket Purchase</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Balance display */}
                    <div className="text-center py-2 bg-gray-800 rounded-lg">
                      <div className="text-sm text-gray-400">Your Balance</div>
                      <div className="text-xl font-bold text-yellow-400">
                        ₹{balance.toFixed(2)}
                      </div>
                    </div>

                    {/* Ticket cost input */}
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Ticket Cost (₹)
                      </label>
                      <Input
                        type="number"
                        value={betAmount}
                        onChange={(e) => setBetAmount(e.target.value)}
                        placeholder="Enter amount"
                        min="1"
                        step="1"
                        max={balance}
                        disabled={!user || gameState !== 'selecting'}
                      />
                      <div className="flex justify-between mt-2 text-xs text-gray-400">
                        {[10, 25, 50, 100].map((percent) => (
                          <button
                            key={percent}
                            onClick={() => setBetAmount(Math.floor((balance * percent) / 100))}
                            className="hover:text-blue-400"
                            disabled={!user || gameState !== 'selecting'}
                          >
                            {percent}%
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Buy ticket button */}
                    <Button
                      onClick={handleBuy}
                      disabled={
                        !user || 
                        gameState !== 'selecting' || 
                        !betAmount || 
                        selectedNumbers.length !== 6 || 
                        parseFloat(betAmount) > balance
                      }
                      className="w-full"
                    >
                      Buy Ticket ({selectedNumbers.length}/6)
                    </Button>

                    {/* Game instructions */}
                    <div className="text-xs text-gray-400 mt-4">
                      <p>Select 6 numbers (1-49)</p>
                      <p>Payouts based on matches:</p>
                      <ul className="list-disc pl-4 mt-1">
                        <li>3 matches: 10x</li>
                        <li>4 matches: 100x</li>
                        <li>5 matches: 10,000x</li>
                        <li>6 matches: Jackpot</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Lottery;