// src/components/Baccarat.js
import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../../hooks/use-websocket';
import { useAuth } from '../../hooks/use-auth';
import { useIsMobile } from '../../hooks/use-mobile';
import { useToast } from '../../hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

const Baccarat = () => {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [betAmount, setBetAmount] = useState('');
  const [choice, setChoice] = useState('player');
  const [hands, setHands] = useState({ playerHand: [], bankerHand: [] });
  const [result, setResult] = useState('');
  const [countdown, setCountdown] = useState(10);
  const [balance, setBalance] = useState(1000);

  useEffect(() => {
    if (lastMessage && lastMessage.userId === user?.id) {
      if (lastMessage.type === 'baccarat_bet') {
        toast({ title: 'Success', description: `Bet placed on ${lastMessage.choice}` });
      } else if (lastMessage.type === 'baccarat_update') {
        setHands({ playerHand: lastMessage.playerHand, bankerHand: lastMessage.bankerHand });
        const win = lastMessage.winners.find((w) => w.userId === user.id);
        setResult(win ? `Won ${win.payout}!` : `Result: ${lastMessage.result}. Lost.`);
        setBalance((prev) => prev + (win ? parseFloat(win.payout) : 0));
        setCountdown(10);
      } else if (lastMessage.type === 'error') {
        toast({ title: 'Error', description: lastMessage.message, variant: 'destructive' });
      }
    }
  }, [lastMessage, user]);

  useEffect(() => {
    const timer = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 10)), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleBet = async () => {
    try {
      const res = await apiRequest('POST', '/api/games/baccarat/bet', {
        userId: user.id,
        betAmount: parseFloat(betAmount),
        choice,
      }, user.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setBalance((prev) => prev - parseFloat(betAmount));
      toast({ title: 'Success', description: 'Bet placed!' });
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-900 text-white font-sans">
      <div className="md:w-1/2 p-6 flex flex-col items-center">
        <h1 className={`text-${isMobile ? '3xl' : '5xl'} font-bold mb-6 text-blue-300`}>Baccarat</h1>
        <div className="w-full max-w-md space-y-6">
          <div className="text-xl text-red-400" aria-live="polite">Player: {hands.playerHand.join(', ')}</div>
          <div className="text-xl text-blue-400" aria-live="polite">Banker: {hands.bankerHand.join(', ')}</div>
          <div className="text-xl text-gray-300" aria-live="polite">Next Deal: {countdown}s</div>
          <div className="text-xl" aria-live="assertive">{result}</div>
          <div className="text-lg">Balance: ${balance.toFixed(2)}</div>
        </div>
      </div>
      <div className="md:w-1/2 p-6 bg-gray-800">
        <h2 className="text-2xl font-bold mb-4 text-blue-300">Controls</h2>
        <input
          type="number"
          value={betAmount}
          onChange={(e) => setBetAmount(e.target.value)}
          placeholder="Bet Amount"
          className="w-full p-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Bet amount"
          disabled={!user}
        />
        <div className="flex space-x-4 mt-4">
          {['player', 'banker', 'tie'].map((c) => (
            <button
              key={c}
              onClick={() => setChoice(c)}
              className={`flex-1 px-4 py-3 rounded-lg ${
                choice === c ? 'bg-blue-600' : 'bg-gray-600'
              } hover:bg-blue-700 transition-colors`}
              aria-label={`Bet on ${c}`}
              disabled={!user}
            >
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
        <button
          onClick={handleBet}
          disabled={!betAmount || !user}
          className="w-full px-4 py-3 mt-4 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-600 transition-colors"
          aria-label="Place bet"
        >
          Bet
        </button>
      </div>
    </div>
  );
};

export default Baccarat;