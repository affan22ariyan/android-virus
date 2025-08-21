// src/components/Keno.js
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

const Keno = () => {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [betAmount, setBetAmount] = useState('');
  const [result, setResult] = useState({
    draw: [],
    matches: 0,
    payout: 0,
    win: false
  });
  const [countdown, setCountdown] = useState(10);
  const [gameState, setGameState] = useState('waiting'); // waiting, betting, drawing, results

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
      if (lastMessage.type === 'keno_bet') {
        setGameState('waiting');
        toast({ 
          title: 'Bet placed!', 
          description: `You selected ${lastMessage.numbers.length} numbers` 
        });
      } else if (lastMessage.type === 'keno_update') {
        setGameState('drawing');
        const win = lastMessage.winners?.find((w) => w.userId === user?.id);
        setResult({
          draw: lastMessage.draw || [],
          matches: win?.matches || 0,
          payout: win?.payout || 0,
          win: !!win
        });
        refetchBalance();
        setCountdown(10);
        setGameState('results');
        setTimeout(() => {
          setGameState('waiting');
          setSelectedNumbers([]);
        }, 5000);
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
            setGameState('betting');
          }
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState]);

  // Place bet mutation
  const placeBetMutation = useMutation({
    mutationFn: async (betData) => {
      const res = await apiRequest('POST', '/api/games/keno/bet', betData);
      return res.json();
    },
    onSuccess: () => {
      refetchBalance();
    },
    onError: (error) => {
      toast({ 
        title: 'Bet failed', 
        description: error.message, 
        variant: 'destructive' 
      });
    }
  });

  const toggleNumber = (num) => {
    if (gameState !== 'betting') return;
    
    setSelectedNumbers((prev) =>
      prev.includes(num) 
        ? prev.filter((n) => n !== num) 
        : prev.length < 10 
          ? [...prev, num] 
          : prev
    );
  };

  const handleBet = async () => {
    const amount = parseFloat(betAmount);
    
    if (!amount || amount < 1) {
      toast({
        title: 'Invalid amount',
        description: 'Minimum bet is ₹1',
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
    
    if (selectedNumbers.length < 1 || selectedNumbers.length > 10) {
      toast({
        title: 'Invalid selection',
        description: 'Please select 1-10 numbers',
        variant: 'destructive'
      });
      return;
    }

    placeBetMutation.mutate({
      userId: user?.id,
      betAmount: amount,
      numbers: selectedNumbers
    });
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
        disabled={!user || gameState !== 'betting'}
        aria-label={`Number ${num}`}
      >
        {num}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-gray-900 text-white p-4">
      <div className="container mx-auto max-w-6xl">
        <Card className="bg-gray-800/90 border-gray-700">
          <CardHeader>
            <CardTitle className="text-2xl md:text-3xl text-center text-yellow-300">
              Keno Lottery
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Main game area */}
              <div className="lg:w-3/4">
                {/* Game status */}
                <div className="flex justify-between items-center mb-6">
                  <Badge variant={gameState === 'betting' ? 'default' : 'secondary'}>
                    {gameState === 'betting' ? 'Select Numbers' : 
                     gameState === 'drawing' ? 'Drawing...' : 
                     gameState === 'results' ? 'Results' : 'Waiting...'}
                  </Badge>
                  <div className="text-lg">
                    Next draw: <span className="text-blue-400">{countdown}s</span>
                  </div>
                </div>

                {/* Keno numbers grid */}
                <div className="grid grid-cols-8 sm:grid-cols-10 gap-2 mb-6">
                  {Array.from({ length: 80 }, (_, i) => i + 1).map(renderNumberButton)}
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
                      Drawn numbers: {result.draw.join(', ')}
                    </div>
                  </div>
                )}

                {/* Selected numbers */}
                {selectedNumbers.length > 0 && (
                  <div className="bg-gray-700/50 p-3 rounded-lg mb-6">
                    <div className="text-sm text-gray-400 mb-1">Your selection:</div>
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
                    <CardTitle className="text-lg">Game Controls</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Balance display */}
                    <div className="text-center py-2 bg-gray-800 rounded-lg">
                      <div className="text-sm text-gray-400">Your Balance</div>
                      <div className="text-xl font-bold text-yellow-400">
                        ₹{balance.toFixed(2)}
                      </div>
                    </div>

                    {/* Bet amount input */}
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Bet Amount (₹)
                      </label>
                      <Input
                        type="number"
                        value={betAmount}
                        onChange={(e) => setBetAmount(e.target.value)}
                        placeholder="Enter amount"
                        min="1"
                        step="1"
                        max={balance}
                        disabled={!user || gameState !== 'betting'}
                      />
                      <div className="flex justify-between mt-2 text-xs text-gray-400">
                        {[10, 25, 50, 100].map((percent) => (
                          <button
                            key={percent}
                            onClick={() => setBetAmount(Math.floor((balance * percent) / 100))}
                            className="hover:text-blue-400"
                            disabled={!user || gameState !== 'betting'}
                          >
                            {percent}%
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Place bet button */}
                    <Button
                      onClick={handleBet}
                      disabled={
                        !user || 
                        gameState !== 'betting' || 
                        !betAmount || 
                        selectedNumbers.length === 0 || 
                        parseFloat(betAmount) > balance
                      }
                      className="w-full"
                    >
                      Place Bet ({selectedNumbers.length}/10)
                    </Button>

                    {/* Game instructions */}
                    <div className="text-xs text-gray-400 mt-4">
                      <p>Select 1-10 numbers (1-80)</p>
                      <p>Payouts based on matches:</p>
                      <ul className="list-disc pl-4 mt-1">
                        <li>1-4 matches: 2x-10x</li>
                        <li>5-7 matches: 20x-100x</li>
                        <li>8-10 matches: 200x-1000x</li>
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

export default Keno;