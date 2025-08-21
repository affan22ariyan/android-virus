
// src/components/RocketCrash.js
import React, { useState, useEffect, useRef } from 'react';
import { useWebSocket } from '../hooks/use-websocket';
import { useAuth } from '../hooks/use-auth';
import { useIsMobile } from '../hooks/use-mobile';
import { useToast } from '../hooks/use-toast';

const RocketCrash = () => {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [multiplier, setMultiplier] = useState(1.0);
  const [status, setStatus] = useState('Waiting...');
  const [isBetActive, setIsBetActive] = useState(false);
  const [betAmount, setBetAmount] = useState('');
  const [autoCashout, setAutoCashout] = useState('');
  const [balance, setBalance] = useState(1000); // Mock; replace with GET /api/wallet/balance
  const canvasRef = useRef(null);

  useEffect(() => {
    if (isConnected && user) {
      sendMessage({ type: 'join_rocket', gameType: 'rocket-crash', data: { userId: user.id } });
    }
  }, [isConnected, user, sendMessage]);

  useEffect(() => {
    if (lastMessage) {
      switch (lastMessage.type) {
        case 'rocket_start':
          setMultiplier(1.0);
          setStatus('Round Started');
          drawRocket(0);
          break;
        case 'rocket_update':
          setMultiplier(lastMessage.multiplier);
          drawRocket(lastMessage.multiplier);
          if (isBetActive && autoCashout && lastMessage.multiplier >= parseFloat(autoCashout)) {
            handleCashout();
          }
          break;
        case 'rocket_crash':
          setStatus(`Crashed at ${lastMessage.crashPoint}x`);
          setIsBetActive(false);
          drawCrash();
          break;
        case 'rocket_waiting':
          setStatus(lastMessage.message);
          startCountdown(2);
          break;
        case 'error':
          toast({ title: 'Error', description: lastMessage.message, variant: 'destructive' });
          break;
      }
    }
  }, [lastMessage, isBetActive, autoCashout]);

  const drawRocket = (multiplier) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#22c55e';
    const y = canvas.height - (multiplier * 50);
    ctx.fillRect(canvas.width / 2 - 15, y, 30, 50);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(canvas.width / 2 - 10, y + 50, 20, 10); // Flame
  };

  const drawCrash = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = isMobile ? '20px sans' : '24px sans';
    ctx.fillText('CRASH!', 160, 200);
    setTimeout(() => drawRocket(0), 1000);
  };

  const startCountdown = (seconds) => {
    let time = seconds;
    const interval = setInterval(() => {
      setStatus(`Next round in ${time}s...`);
      time--;
      if (time < 0) clearInterval(interval);
    }, 1000);
  };

  const handleBet = async () => {
    try {
      const res = await apiRequest('POST', '/api/games/rocket-crash/bet', {
        userId: user.id,
        betAmount: parseFloat(betAmount),
        autoCashout: autoCashout ? parseFloat(autoCashout) : undefined,
      }, user.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setIsBetActive(true);
      setBalance((prev) => prev - parseFloat(betAmount));
      toast({ title: 'Success', description: 'Bet placed!' });
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleCashout = async () => {
    try {
      const res = await apiRequest('POST', '/api/games/rocket-crash/cashout', {
        userId: user.id,
        sessionId: 'mock-session', // Replace with actual sessionId
      }, user.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setIsBetActive(false);
      setBalance((prev) => prev + data.payout);
      toast({ title: 'Success', description: `Cashed out at ${multiplier.toFixed(2)}x!` });
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-900 text-white font-sans">
      <div className="md:w-3/4 p-6 flex flex-col items-center">
        <h1 className={`text-${isMobile ? '3xl' : '5xl'} font-bold mb-6 text-blue-300`}>Rocket Crash</h1>
        <canvas
          ref={canvasRef}
          width={isMobile ? 300 : 400}
          height={isMobile ? 300 : 400}
          className="border border-gray-700 mb-6 rounded-lg shadow-lg"
          aria-label="Rocket animation"
        ></canvas>
        <div className={`text-${isMobile ? '3xl' : '5xl'} font-bold text-green-400 animate-pulse`} aria-live="polite">
          {multiplier.toFixed(2)}x
        </div>
        <div className="text-xl mt-4 text-gray-300" aria-live="polite">{status}</div>
        <div className="text-lg mt-2">Balance: ${balance.toFixed(2)}</div>
      </div>
      <div className="md:w-1/4 p-6 bg-gray-800">
        <h2 className="text-2xl font-bold mb-4 text-blue-300">Controls</h2>
        <div className="space-y-4">
          <input
            type="number"
            value={betAmount}
            onChange={(e) => setBetAmount(e.target.value)}
            placeholder="Bet Amount"
            className="w-full p-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Bet amount"
            disabled={!user}
          />
          <input
            type="number"
            value={autoCashout}
            onChange={(e) => setAutoCashout(e.target.value)}
            placeholder="Auto Cashout (optional)"
            className="w-full p-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Auto cashout multiplier"
            disabled={!user}
          />
          <div className="flex space-x-4">
            <button
              onClick={handleBet}
              disabled={isBetActive || !betAmount || !user}
              className="flex-1 px-4 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-600 transition-colors"
              aria-label="Place bet"
            >
              Bet
            </button>
            <button
              onClick={handleCashout}
              disabled={!isBetActive || !user}
              className="flex-1 px-4 py-3 bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-gray-600 transition-colors"
              aria-label="Cash out"
            >
              Cash Out
            </button>
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        .animate-pulse {
          animation: pulse 2s infinite;
        }
      `}</style>
    </div>
  );
};

export default RocketCrash;