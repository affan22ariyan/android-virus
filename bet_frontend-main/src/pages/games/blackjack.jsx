// src/components/Blackjack.js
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

const Blackjack = () => {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  
  const [tableState, setTableState] = useState({ 
    players: [], 
    dealerHand: [],
    currentPlayer: null,
    gameStage: 'waiting' // waiting, betting, playing, results
  });
  
  const [tableId, setTableId] = useState('');
  const [betAmount, setBetAmount] = useState('');
  const [result, setResult] = useState('');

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
      if (lastMessage.type === 'blackjack_update') {
        setTableState({
          players: lastMessage.players || [],
          dealerHand: lastMessage.dealerHand || [],
          currentPlayer: lastMessage.currentPlayer,
          gameStage: lastMessage.gameStage || 'waiting'
        });
        setTableId(lastMessage.tableId || '');
      } else if (lastMessage.type === 'blackjack_result') {
        const payout = lastMessage.payout || 0;
        setResult(payout > 0 ? `Won ₹${payout.toFixed(2)}!` : 'Lost this round');
        refetchBalance();
        toast({
          title: payout > 0 ? 'You won!' : 'Round over',
          description: payout > 0 ? `You won ₹${payout.toFixed(2)}!` : 'Better luck next time',
          variant: payout > 0 ? 'default' : 'destructive',
        });
        setTableState(prev => ({
          ...prev,
          gameStage: 'results'
        }));
        setTimeout(() => {
          setTableState(prev => ({
            ...prev,
            gameStage: 'betting'
          }));
          setResult('');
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

  // Join table mutation
  const joinTableMutation = useMutation({
    mutationFn: async (joinData) => {
      const res = await apiRequest('POST', '/api/games/blackjack/join', joinData);
      return res.json();
    },
    onSuccess: () => {
      refetchBalance();
      toast({ title: 'Success', description: 'Joined table!' });
    },
    onError: (error) => {
      toast({ 
        title: 'Error', 
        description: error.message, 
        variant: 'destructive' 
      });
    }
  });

  // Game action mutation
  const gameActionMutation = useMutation({
    mutationFn: async (actionData) => {
      const res = await apiRequest('POST', '/api/games/blackjack/action', actionData);
      return res.json();
    },
    onSuccess: () => {
      toast({ 
        title: 'Action taken', 
        description: 'Your move was processed' 
      });
    },
    onError: (error) => {
      toast({ 
        title: 'Error', 
        description: error.message, 
        variant: 'destructive' 
      });
    }
  });

  const handleJoin = async () => {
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

    joinTableMutation.mutate({
      userId: user?.id,
      betAmount: amount
    });
  };

  const handleAction = (action) => {
    if (!tableId) return;
    
    gameActionMutation.mutate({
      tableId,
      userId: user?.id,
      action
    });
  };

  const calculateHandValue = (hand) => {
    let value = 0;
    let aces = 0;
    
    hand.forEach(card => {
      const rank = card.slice(0, -1);
      if (rank === 'A') {
        value += 11;
        aces++;
      } else if (['K', 'Q', 'J'].includes(rank)) {
        value += 10;
      } else {
        value += parseInt(rank) || 0;
      }
    });
    
    while (value > 21 && aces > 0) {
      value -= 10;
      aces--;
    }
    
    return value;
  };

  const renderCard = (card, isHidden = false) => {
    if (!card) return null;
    
    if (isHidden) {
      return (
        <div className="w-16 h-24 bg-blue-900 rounded-md flex items-center justify-center m-1 border border-gray-600">
          <div className="text-white text-xl">?</div>
        </div>
      );
    }
    
    const suit = card.slice(-1);
    const rank = card.slice(0, -1);
    const suitSymbols = {
      'H': '♥', // Hearts
      'D': '♦', // Diamonds
      'C': '♣', // Clubs
      'S': '♠'  // Spades
    };
    
    const colorClass = suit === 'H' || suit === 'D' ? 'text-red-500' : 'text-black';
    
    return (
      <div className={`w-16 h-24 bg-white rounded-md flex flex-col items-center justify-center m-1 border border-gray-300 ${colorClass}`}>
        <div className="text-xs font-bold absolute top-1 left-1">{rank}</div>
        <div className="text-xl">{suitSymbols[suit]}</div>
        <div className="text-xs font-bold absolute bottom-1 right-1 transform rotate-180">{rank}</div>
      </div>
    );
  };

  const isCurrentPlayer = tableState.currentPlayer === user?.id;
  const playerHand = tableState.players.find(p => p.userId === user?.id)?.hand || [];
  const playerBet = tableState.players.find(p => p.userId === user?.id)?.betAmount || 0;
  const canAct = isCurrentPlayer && playerHand.length > 0 && tableState.gameStage === 'playing';

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-gray-900 text-white p-4">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main game area */}
          <div className="lg:w-3/4">
            <Card className="bg-green-800/90 border-green-700">
              <CardHeader>
                <CardTitle className="text-2xl md:text-3xl text-yellow-300">
                  Blackjack
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Dealer area */}
                <div className="mb-8">
                  <div className="text-center mb-2">
                    <Badge variant="secondary" className="text-sm">
                      Dealer {tableState.gameStage === 'results' && `(${calculateHandValue(tableState.dealerHand)})`}
                    </Badge>
                  </div>
                  <div className="flex justify-center">
                    {tableState.dealerHand.length > 0 ? (
                      <>
                        {renderCard(tableState.dealerHand[0])}
                        {tableState.gameStage === 'results' ? (
                          tableState.dealerHand.slice(1).map((card, i) => (
                            <div key={i}>{renderCard(card)}</div>
                          ))
                        ) : (
                          renderCard(null, true)
                        )}
                      </>
                    ) : (
                      <div className="text-gray-400 italic">Dealer cards will appear here</div>
                    )}
                  </div>
                </div>

                {/* Players */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tableState.players.map((player) => {
                    const isUser = player.userId === user?.id;
                    const handValue = calculateHandValue(player.hand);
                    const isBusted = handValue > 21;
                    
                    return (
                      <Card 
                        key={player.userId}
                        className={`${isUser ? 'bg-blue-900/50 border-blue-700' : 'bg-gray-800/50 border-gray-700'} ${
                          isBusted ? 'border-red-500' : ''
                        }`}
                      >
                        <CardHeader>
                          <CardTitle className="flex justify-between items-center">
                            <span>
                              {isUser ? 'You' : `Player ${player.userId.slice(0, 4)}`}
                            </span>
                            <div className="flex gap-2">
                              <Badge variant="outline">
                                ₹{player.betAmount?.toFixed(2) || '0.00'}
                              </Badge>
                              {player.hand.length > 0 && (
                                <Badge variant={isBusted ? 'destructive' : 'secondary'}>
                                  {handValue}{isBusted ? ' (BUST)' : ''}
                                </Badge>
                              )}
                            </div>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex justify-center">
                            {player.hand.length > 0 ? (
                              player.hand.map((card, i) => (
                                <div key={i}>{renderCard(card)}</div>
                              ))
                            ) : (
                              <div className="text-gray-400 italic">Waiting for cards...</div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Game result */}
                {result && (
                  <div className={`mt-6 text-center text-xl font-bold ${
                    result.includes('Won') ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {result}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Controls sidebar */}
          <div className="lg:w-1/4">
            <Card className="bg-gray-800/90 border-gray-700">
              <CardHeader>
                <CardTitle className="text-xl">Game Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Balance display */}
                <div className="text-center py-2 bg-gray-700 rounded-lg">
                  <div className="text-sm text-gray-400">Your Balance</div>
                  <div className="text-xl font-bold text-yellow-400">
                    ₹{balance.toFixed(2)}
                  </div>
                </div>

                {/* Join table form */}
                {tableState.gameStage === 'betting' && (
                  <div className="space-y-4">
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
                        disabled={!user || !!tableId}
                      />
                      <div className="flex justify-between mt-2 text-xs text-gray-400">
                        {[10, 25, 50, 100].map((percent) => (
                          <button
                            key={percent}
                            onClick={() => setBetAmount(Math.floor((balance * percent) / 100))}
                            className="hover:text-blue-400"
                            disabled={!user || !!tableId}
                          >
                            {percent}%
                          </button>
                        ))}
                      </div>
                    </div>
                    <Button
                      onClick={handleJoin}
                      disabled={!betAmount || !user || !!tableId || parseFloat(betAmount) > balance}
                      className="w-full"
                    >
                      Join Table
                    </Button>
                  </div>
                )}

                {/* Game actions */}
                {tableState.gameStage === 'playing' && (
                  <div className="space-y-2">
                    <div className="text-sm text-center text-gray-400">
                      {isCurrentPlayer ? (
                        <span className="text-green-400">Your turn to act</span>
                      ) : (
                        <span>Waiting for other players...</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        onClick={() => handleAction('hit')}
                        disabled={!canAct}
                        variant="default"
                        className="w-full"
                      >
                        Hit
                      </Button>
                      <Button
                        onClick={() => handleAction('stand')}
                        disabled={!canAct}
                        variant="secondary"
                        className="w-full"
                      >
                        Stand
                      </Button>
                    </div>
                    <Button
                      onClick={() => handleAction('double')}
                      disabled={!canAct || playerHand.length !== 2 || (parseFloat(betAmount) * 2 > balance)}
                      variant="outline"
                      className="w-full"
                    >
                      Double Down
                    </Button>
                  </div>
                )}

                {/* Game status */}
                <div className="text-xs text-gray-400 mt-4">
                  <p>Current stage: {tableState.gameStage}</p>
                  {playerBet > 0 && (
                    <p>Your bet: ₹{playerBet.toFixed(2)}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blackjack;