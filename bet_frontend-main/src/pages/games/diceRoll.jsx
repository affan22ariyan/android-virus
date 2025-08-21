// src/components/DiceRoll.js
import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useWebSocket } from '../../hooks/use-websocket';
import { useAuth } from '../../hooks/use-auth';
import { useIsMobile } from '../../hooks/use-mobile';
import { useToast } from '../../hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

const DiceRoll = () => {
  const { isConnected, lastMessage, sendMessage } = useWebSocket();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [betAmount, setBetAmount] = useState('');
  const [prediction, setPrediction] = useState(1);
  const [result, setResult] = useState('');
  const [countdown, setCountdown] = useState(10);
  const [isRolling, setIsRolling] = useState(false);
  const [winEffect, setWinEffect] = useState(false);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const physicsRef = useRef({
    rotationX: 0,
    rotationY: 0,
    rotationZ: 0,
    velocityX: 0,
    velocityY: 0,
    velocityZ: 0,
    currentFace: 1
  });

  // Dice faces definitions
  const diceFaces = {
    1: [[0.5, 0.5]],
    2: [[0.25, 0.25], [0.75, 0.75]],
    3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
    4: [[0.25, 0.25], [0.25, 0.75], [0.75, 0.25], [0.75, 0.75]],
    5: [[0.25, 0.25], [0.25, 0.75], [0.5, 0.5], [0.75, 0.25], [0.75, 0.75]],
    6: [[0.25, 0.25], [0.25, 0.5], [0.25, 0.75], [0.75, 0.25], [0.75, 0.5], [0.75, 0.75]]
  };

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

  // Place bet mutation
  const placeBetMutation = useMutation({
    mutationFn: async (betData) => {
      const res = await apiRequest('POST', '/api/games/dice/bet', betData);
      return res.json();
    },
    onSuccess: () => {
      refetchBalance();
      toast({ 
        title: 'Bet placed!', 
        description: `Waiting for dice roll...`,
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

  // Initialize canvas and draw initial dice
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = isMobile ? 180 : 220;
      canvas.height = isMobile ? 180 : 220;
      drawDice(1, 0, 0, 0);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isMobile]);

  // Handle WebSocket messages
  useEffect(() => {
    if (lastMessage && lastMessage.userId === user?.id) {
      if (lastMessage.type === 'dice_bet') {
        toast({ title: 'Success', description: `Bet placed on ${lastMessage.prediction}` });
        refetchBalance();
      } else if (lastMessage.type === 'dice_update') {
        startRollAnimation(lastMessage.result);
        const win = lastMessage.winners?.find((w) => w.userId === user.id);
        
        if (win) {
          setResult(`Won ₹${win.winAmount?.toFixed(2)}!`);
          setWinEffect(true);
          setTimeout(() => setWinEffect(false), 2000);
        } else {
          setResult(`Rolled ${lastMessage.result}. You lost.`);
        }
        
        refetchBalance();
        setCountdown(10);
      } else if (lastMessage.type === 'error') {
        toast({ title: 'Error', description: lastMessage.message, variant: 'destructive' });
      }
    }
  }, [lastMessage, user]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 10)), 1000);
    return () => clearInterval(timer);
  }, []);

  // Draw dice with current face and rotation
  const drawDice = (face, rotX, rotY, rotZ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const size = Math.min(canvas.width, canvas.height);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Save context and apply rotations
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotX);
    ctx.rotate(rotY);
    ctx.rotate(rotZ);
    ctx.translate(-centerX, -centerY);
    
    // Draw dice base
    ctx.fillStyle = '#ef4444';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 5;
    
    // Draw dice with rounded corners
    ctx.beginPath();
    ctx.roundRect(centerX - size/2, centerY - size/2, size, size, size * 0.1);
    ctx.fill();
    
    // Draw dice border
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw dots
    ctx.fillStyle = 'white';
    const dotSize = size * 0.08;
    
    diceFaces[face]?.forEach(pos => {
      const [x, y] = pos;
      const dotX = centerX - size/2 + x * size;
      const dotY = centerY - size/2 + y * size;
      
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      
      ctx.beginPath();
      ctx.arc(dotX, dotY, dotSize, 0, Math.PI * 2);
      ctx.fill();
    });
    
    ctx.restore();
  };

  // Start dice roll animation
  const startRollAnimation = (finalNumber) => {
    setIsRolling(true);
    let startTime = null;
    const duration = 3000; // 3 seconds
    
    // Initialize physics with random velocities
    physicsRef.current = {
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      velocityX: (Math.random() - 0.5) * 0.2,
      velocityY: (Math.random() - 0.5) * 0.2,
      velocityZ: (Math.random() - 0.5) * 0.2,
      currentFace: Math.floor(Math.random() * 6) + 1
    };
    
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = (timestamp - startTime) / duration;
      
      if (progress < 1) {
        const physics = physicsRef.current;
        
        // Apply friction
        physics.velocityX *= 0.98;
        physics.velocityY *= 0.98;
        physics.velocityZ *= 0.98;
        
        // Update rotations
        physics.rotationX += physics.velocityX;
        physics.rotationY += physics.velocityY;
        physics.rotationZ += physics.velocityZ;
        
        // Change face randomly during first 80% of animation
        if (progress < 0.8 && Math.random() > 0.7) {
          physics.currentFace = Math.floor(Math.random() * 6) + 1;
        }
        
        // Slow down and prepare for final face in last 20%
        if (progress > 0.8) {
          physics.velocityX *= 0.9;
          physics.velocityY *= 0.9;
          physics.velocityZ *= 0.9;
          
          // Start settling on final face
          if (progress > 0.95) {
            physics.currentFace = finalNumber;
          }
        }
        
        drawDice(physics.currentFace, physics.rotationX, physics.rotationY, physics.rotationZ);
        animationRef.current = requestAnimationFrame(animate);
      } else {
        // Animation complete
        drawDice(finalNumber, 0, 0, 0);
        setIsRolling(false);
      }
    };
    
    animationRef.current = requestAnimationFrame(animate);
  };

  const handleBet = async () => {
    if (isRolling) {
      toast({ 
        title: 'Please wait', 
        description: 'Cannot bet while dice is rolling', 
        variant: 'destructive' 
      });
      return;
    }
    
    const amount = parseFloat(betAmount);
    
    if (isNaN(amount)) {
      toast({
        title: 'Invalid amount',
        description: 'Please enter a valid bet amount',
        variant: 'destructive'
      });
      return;
    }
    
    if (amount > balance) {
      toast({
        title: 'Insufficient balance',
        description: 'You don\'t have enough funds for this bet',
        variant: 'destructive'
      });
      return;
    }
    
    if (amount < 0.01) {
      toast({
        title: 'Minimum bet',
        description: 'Minimum bet is ₹0.01',
        variant: 'destructive'
      });
      return;
    }

    placeBetMutation.mutate({
      userId: user?.id,
      betAmount: amount,
      prediction,
    });
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-900 text-white font-sans relative overflow-hidden">
      {/* Win effect particles */}
      {winEffect && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-yellow-400 animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 10 + 5}px`,
                height: `${Math.random() * 10 + 5}px`,
                animationDelay: `${Math.random() * 2}s`,
                opacity: 0.7
              }}
            />
          ))}
        </div>
      )}
      
      <div className="md:w-1/2 p-6 flex flex-col items-center justify-center">
        <h1 className={`text-${isMobile ? '3xl' : '5xl'} font-bold mb-6 text-blue-300`}>Dice Roll</h1>
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="border-2 border-gray-700 mb-6 rounded-xl shadow-xl transition-all duration-100"
            aria-label="Dice"
          />
          {isRolling && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-pulse text-white text-lg bg-black bg-opacity-50 px-4 py-2 rounded-full">
                Rolling...
              </div>
            </div>
          )}
        </div>
        
        <div className="text-xl md:text-2xl text-gray-300 mb-2">
          Next Roll: <span className="text-blue-400">{countdown}s</span>
        </div>
        
        <div className={`text-xl md:text-2xl font-semibold mb-4 transition-all duration-300 ${
          result.includes('Won') ? 'text-green-400 scale-110' : 'text-red-400'
        }`}>
          {result || 'Place your bet!'}
        </div>
        
        <div className="text-lg md:text-xl bg-gray-800 px-6 py-3 rounded-lg shadow">
          Balance: <span className="text-yellow-400 font-mono">₹{balance.toFixed(2)}</span>
        </div>
      </div>
      
      <div className="md:w-1/2 p-6 bg-gray-800 flex flex-col justify-center">
        <div className="max-w-md mx-auto w-full">
          <h2 className="text-2xl font-bold mb-6 text-blue-300">Place Your Bet</h2>
          
          <div className="mb-4">
            <label className="block text-gray-400 mb-2">Bet Amount (₹)</label>
            <div className="relative">
              <input
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-3 p-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!user || isRolling}
                min="0.01"
                step="0.01"
                max={balance}
              />
            </div>
            <div className="flex justify-between mt-1 text-sm text-gray-500">
              {[25, 50, 75, 100].map((percent) => (
                <button 
                  key={percent}
                  onClick={() => setBetAmount(((balance * percent) / 100).toFixed(2))}
                  className="hover:text-blue-400"
                  disabled={!user || isRolling}
                >
                  {percent}%
                </button>
              ))}
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-gray-400 mb-2">Predict Number</label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  onClick={() => setPrediction(n)}
                  className={`p-3 rounded-lg transition-all ${
                    prediction === n 
                      ? 'bg-blue-600 scale-105 shadow-lg' 
                      : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                  disabled={!user || isRolling}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          
          <button
            onClick={handleBet}
            disabled={!betAmount || !user || isRolling || parseFloat(betAmount) > balance || parseFloat(betAmount) < 0.01}
            className={`w-full px-4 py-4 rounded-lg font-bold text-lg transition-all ${
              isRolling || !user
                ? 'bg-gray-600 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02] active:scale-95 shadow-lg'
            }`}
          >
            {isRolling ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Rolling...
              </span>
            ) : user ? (
              `Place Bet (${prediction})`
            ) : (
              'Login to Play'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiceRoll;