// src/components/CasinoHoldem.js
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

const CasinoHoldem = () => {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  
  const [tableState, setTableState] = useState({ 
    players: [], 
    communityCards: [],
    currentPlayer: null,
    pot: 0,
    stage: 'waiting' // waiting, preflop, flop, turn, river, showdown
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
      if (lastMessage.type === 'holdem_update') {
        setTableState({
          players: lastMessage.players || [],
          communityCards: lastMessage.communityCards || [],
          currentPlayer: lastMessage.currentPlayer,
          pot: lastMessage.pot || 0,
          stage: lastMessage.stage || 'waiting'
        });
        setTableId(lastMessage.tableId || '');
      } else if (lastMessage.type === 'holdem_result') {
        const winAmount = lastMessage.payout || 0;
        setResult(winAmount > 0 ? `Won ₹${winAmount.toFixed(2)}!` : 'Lost this round');
        refetchBalance();
        toast({
          title: winAmount > 0 ? 'You won!' : 'Round over',
          description: winAmount > 0 ? `You won ₹${winAmount.toFixed(2)}!` : 'Better luck next time',
          variant: winAmount > 0 ? 'default' : 'destructive',
        });
      } else if (lastMessage.type === 'error') {
        toast({ 
          title: 'Error', 
          description: lastMessage.message, 
          variant: 'destructive' 
        });
      }
    }
  }, [lastMessage]);

  // Join table mutation
  const joinTableMutation = useMutation({
    mutationFn: async (joinData) => {
      const res = await apiRequest('POST', '/api/games/holdem/join', joinData);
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
      const res = await apiRequest('POST', '/api/games/holdem/action', actionData);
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

  const renderCard = (card) => {
    if (!card) return null;
    const suit = card.slice(-1);
    const value = card.slice(0, -1);
    const suitSymbols = {
      'H': '♥', // Hearts
      'D': '♦', // Diamonds
      'C': '♣', // Clubs
      'S': '♠'  // Spades
    };
    
    const colorClass = suit === 'H' || suit === 'D' ? 'text-red-500' : 'text-black';
    
    return (
      <div className={`w-12 h-16 bg-white rounded-md flex flex-col items-center justify-center m-1 ${colorClass}`}>
        <div className="text-xs font-bold">{value}</div>
        <div className="text-lg">{suitSymbols[suit]}</div>
      </div>
    );
  };

  const isCurrentPlayer = tableState.currentPlayer === user?.id;
  const playerHand = tableState.players.find(p => p.userId === user?.id)?.hand || [];
  const canAct = isCurrentPlayer && playerHand.length > 0 && tableState.stage !== 'showdown';

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-gray-900 text-white p-4">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main game area */}
          <div className="lg:w-3/4">
            <Card className="bg-green-800/90 border-green-700">
              <CardHeader>
                <CardTitle className="text-2xl md:text-3xl text-yellow-300">
                  Casino Hold'em
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Community cards */}
                <div className="mb-8">
                  <div className="flex justify-center mb-2">
                    <Badge variant="secondary" className="text-sm">
                      {tableState.stage.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex justify-center">
                    {tableState.communityCards.length > 0 ? (
                      tableState.communityCards.map((card, i) => (
                        <div key={i}>{renderCard(card)}</div>
                      ))
                    ) : (
                      <div className="text-gray-400 italic">Community cards will appear here</div>
                    )}
                  </div>
                  <div className="text-center mt-2 text-yellow-200">
                    Pot: ₹{tableState.pot.toFixed(2)}
                  </div>
                </div>

                {/* Players */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tableState.players.map((player) => (
                    <Card 
                      key={player.userId}
                      className={`${player.userId === user?.id ? 'bg-blue-900/50 border-blue-700' : 'bg-gray-800/50 border-gray-700'}`}
                    >
                      <CardHeader>
                        <CardTitle className="flex justify-between items-center">
                          <span>
                            {player.userId === user?.id ? 'You' : `Player ${player.userId.slice(0, 4)}`}
                          </span>
                          <Badge variant="outline">
                            ₹{player.ante?.toFixed(2) || '0.00'}
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex justify-center">
                          {player.hand.length > 0 ? (
                            player.hand.map((card, i) => (
                              <div key={i}>
                                {player.userId === user?.id || tableState.stage === 'showdown' ? (
                                  renderCard(card)
                                ) : (
                                  <div className="w-12 h-16 bg-blue-900 rounded-md m-1 flex items-center justify-center">
                                    <div className="text-white text-xl">?</div>
                                  </div>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="text-gray-400 italic">Waiting for cards...</div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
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
                {!tableId && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Ante Amount (₹)
                      </label>
                      <Input
                        type="number"
                        value={betAmount}
                        onChange={(e) => setBetAmount(e.target.value)}
                        placeholder="Enter amount"
                        min="1"
                        step="1"
                        max={balance}
                        disabled={!user}
                      />
                      <div className="flex justify-between mt-2 text-xs text-gray-400">
                        {[10, 25, 50, 100].map((percent) => (
                          <button
                            key={percent}
                            onClick={() => setBetAmount(Math.floor((balance * percent) / 100))}
                            className="hover:text-blue-400"
                            disabled={!user}
                          >
                            {percent}%
                          </button>
                        ))}
                      </div>
                    </div>
                    <Button
                      onClick={handleJoin}
                      disabled={!betAmount || !user || parseFloat(betAmount) > balance}
                      className="w-full"
                    >
                      Join Table
                    </Button>
                  </div>
                )}

                {/* Game actions */}
                {tableId && (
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
                        onClick={() => handleAction('call')}
                        disabled={!canAct}
                        variant="success"
                        className="w-full"
                      >
                        Call
                      </Button>
                      <Button
                        onClick={() => handleAction('fold')}
                        disabled={!canAct}
                        variant="destructive"
                        className="w-full"
                      >
                        Fold
                      </Button>
                    </div>
                    <Button
                      onClick={() => handleAction('check')}
                      disabled={!canAct}
                      variant="outline"
                      className="w-full"
                    >
                      Check
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CasinoHoldem;