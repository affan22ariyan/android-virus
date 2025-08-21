import { useState, useEffect, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Rocket, DollarSign, Users, Wifi, WifiOff, Info } from 'lucide-react';
import { motion, useAnimation } from 'framer-motion';

export default function RocketCrashGame() {
  const [betAmount, setBetAmount] = useState(10);
  const [autoCashout, setAutoCashout] = useState(2.0);
  const [isBetting, setIsBetting] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [gameState, setGameState] = useState({
    isActive: false,
    isPaused: false,
    multiplier: 1.0,
    crashed: false,
    players: [],
    startTime: null,
    crashPoint: null,
  });
  const [isConnected, setIsConnected] = useState(false);

  const { user } = useAuth();
  const { toast } = useToast();
  const rocketControls = useAnimation();
  const socketRef = useRef(null);

  // Get user balance
  const { data: balance } = useQuery({
    queryKey: ['api/wallet/balance'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/wallet/balance');
      return res.json();
    },
    enabled: !!user,
  });

  // Place bet mutation
  const placeBetMutation = useMutation({
    mutationFn: async (betData) => {
      if (!betData.betAmount || betData.betAmount < 1) {
        throw new Error('Bet amount must be at least ₹1');
      }
      if (betData.autoCashout && betData.autoCashout < 1.01) {
        throw new Error('Auto cashout must be at least 1.01x');
      }
      const res = await apiRequest('POST', '/api/games/rocket-crash/bet', betData);
      const result = await res.json();
      setSessionId(result._id);
      return result;
    },
    onSuccess: (data) => {
      setIsBetting(true);
      queryClient.invalidateQueries(['api/wallet/balance']);
      toast({
        title: 'Bet Placed!',
        description: `₹${betAmount} bet placed. Good luck!`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Bet Failed',
        description: error.message || 'Failed to place bet. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Cash out mutation
  const cashOutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/games/rocket-crash/cashout', { sessionId });
      const result = await res.json();
      return result;
    },
    onSuccess: (data) => {
      setIsBetting(false);
      setSessionId(null);
      queryClient.invalidateQueries(['api/wallet/balance']);
      toast({
        title: 'Cashed Out!',
        description: `Won ₹${data.winAmount?.toFixed(2)} at ${data.multiplier}x!`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Cash Out Failed',
        description: error.message || 'Failed to cash out. Please try again.',
        variant: 'destructive',
      });
    },
  });

  // WebSocket connection and message handling
  useEffect(() => {
    if (!socketRef.current) {
      socketRef.current = new WebSocket(`${import.meta.env.VITE_WEB_SOCKET_URL || 'ws://localhost:5000/ws'}`);

      socketRef.current.onopen = () => {
        setIsConnected(true);
        console.log('WebSocket connected');
      };

      socketRef.current.onclose = () => {
        setIsConnected(false);
        console.log('WebSocket disconnected, attempting to reconnect...');
        setTimeout(() => {
          socketRef.current = null;
          setIsConnected(false);
        }, 3000);
      };

      socketRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      socketRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('WebSocket message received:', data);

        if (data.type === 'rocket_start') {
          setGameState({
            isActive: true,
            isPaused: false,
            crashed: false,
            multiplier: 1.0,
            startTime: data.startTime,
            crashPoint: data.crashPoint,
            players: data.players || gameState.players,
          });
          rocketControls.start({
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            rotate: 0,
            transition: { type: 'spring', stiffness: 100, damping: 10 },
          });
        } else if (data.type === 'rocket_update') {
          setGameState((prev) => ({
            ...prev,
            multiplier: data.multiplier,
            isActive: true,
            isPaused: false,
            crashed: false,
            players: data.players || prev.players,
          }));
          rocketControls.start({
            x: Math.min((data.multiplier - 1) * 75, window.innerWidth < 640 ? 100 : 200),
            y: -Math.min((data.multiplier - 1) * 150, window.innerWidth < 640 ? 200 : 400),
            scale: Math.min(1 + (data.multiplier - 1) * 0.05, 1.5),
            rotate: [0, 3, -3, 0],
            transition: {
              x: { duration: 0.05 },
              y: { duration: 0.05 },
              scale: { duration: 0.05 },
              rotate: { repeat: Infinity, duration: 0.4 },
            },
          });
        } else if (data.type === 'rocket_crash') {
          setGameState((prev) => ({
            ...prev,
            isActive: false,
            isPaused: true,
            crashed: true,
            crashPoint: data.crashPoint,
            players: data.players || prev.players,
          }));
          rocketControls.start({
            scale: [1, 3, 0],
            opacity: [1, 1, 0],
            rotate: [0, 180, 360],
            transition: { duration: 1.0 },
          });
          if (isBetting) {
            setIsBetting(false);
            setSessionId(null);
            toast({
              title: 'Rocket Crashed!',
              description: `The rocket crashed at ${data.crashPoint.toFixed(2)}x`,
              variant: 'destructive',
            });
          }
        } else if (data.type === 'rocket_waiting') {
          setGameState((prev) => ({
            ...prev,
            isActive: false,
            isPaused: true,
            crashed: false,
            multiplier: 1.0,
          }));
          setIsBetting(false);
          setSessionId(null);
        }
      };
    }

    return () => {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.close();
      }
    };
  }, [rocketControls, gameState.players]);

  // Fallback to reset isBetting after crash
  useEffect(() => {
    if (!gameState.isActive && gameState.crashed && isBetting) {
      setIsBetting(false);
      setSessionId(null);
    }
  }, [gameState.isActive, gameState.crashed, isBetting]);

  // Auto-cashout logic
  useEffect(() => {
    if (
      isBetting &&
      autoCashout &&
      gameState.isActive &&
      !gameState.crashed &&
      gameState.multiplier >= autoCashout
    ) {
      cashOutMutation.mutate();
    }
  }, [isBetting, autoCashout, gameState, cashOutMutation]);

  const handlePlaceBet = () => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please login to place bets',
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

    placeBetMutation.mutate({
      betAmount,
      autoCashout: autoCashout >= 1.01 ? autoCashout : null,
    });
  };

  const handleCashOut = () => {
    cashOutMutation.mutate();
  };

  // Animation variants
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  const buttonVariants = {
    hover: { scale: 1.05 },
    tap: { scale: 0.95 },
  };

  const playerVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: { delay: i * 0.1 },
    }),
  };

  const rocketVariants = {
    idle: {
      y: [0, -5, 0],
      transition: {
        repeat: Infinity,
        duration: 2,
        ease: "easeInOut"
      }
    },
    flying: {
      x: [0, 50, 0],
      y: [0, -100, -200],
      scale: [1, 1.2, 1.5],
      transition: {
        duration: 10,
        ease: "linear"
      }
    },
    crash: {
      scale: [1, 1.5, 0],
      opacity: [1, 0.8, 0],
      rotate: [0, 45, 90],
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 p-4 sm:p-6">
      <div className="container mx-auto max-w-full sm:max-w-4xl lg:max-w-6xl">
        {/* Header */}
        <motion.div
          className="mb-6 sm:mb-8 text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white flex items-center justify-center">
            <Rocket className="mr-2 sm:mr-3 h-6 sm:h-8 w-6 sm:w-8 text-yellow-400" />
            Rocket Crash
          </h1>
          <p className="text-sm sm:text-base text-gray-300">Watch the rocket soar and cash out before it crashes!</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Game Display */}
          <motion.div variants={cardVariants} initial="hidden" animate="visible">
            <Card className="bg-gray-800/90 border-gray-700 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:40px_40px] opacity-10"></div>
              <CardContent className="p-0 relative z-10">
                <div className="relative h-[70vh] min-h-80 sm:min-h-[500px] bg-gradient-to-b from-gray-900 to-blue-900/30 rounded-lg overflow-hidden">
                  {/* Status Indicators */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <Badge 
                      variant={isConnected ? "default" : "destructive"} 
                      className="flex items-center gap-1 text-xs bg-yellow-500 hover:bg-yellow-600 text-black"
                    >
                      {isConnected ? (
                        <>
                          <Wifi className="h-3 w-3" />
                          <span>Connected</span>
                        </>
                      ) : (
                        <>
                          <WifiOff className="h-3 w-3" />
                          <span>Disconnected</span>
                        </>
                      )}
                    </Badge>
                    <Badge 
                      variant={gameState.isActive ? "default" : "secondary"} 
                      className="text-xs bg-yellow-500 hover:bg-yellow-600 text-black"
                    >
                      {gameState.isActive ? 'Round Active' : gameState.isPaused ? 'Paused' : 'Round Ended'}
                    </Badge>
                  </div>

                  {/* Space background elements */}
                  <div className="absolute inset-0">
                    {[...Array(20)].map((_, i) => (
                      <div 
                        key={i}
                        className="absolute rounded-full bg-white/30"
                        style={{
                          width: `${Math.random() * 3 + 1}px`,
                          height: `${Math.random() * 3 + 1}px`,
                          top: `${Math.random() * 100}%`,
                          left: `${Math.random() * 100}%`,
                          opacity: Math.random() * 0.5 + 0.3,
                          animation: `twinkle ${Math.random() * 5 + 3}s infinite alternate`
                        }}
                      />
                    ))}
                  </div>
                  
                  {/* Rocket Animation */}
                  <motion.div
                    className="absolute"
                    animate={rocketControls}
                    style={{ bottom: '20px', left: '20px' }}
                    variants={rocketVariants}
                    initial="idle"
                  >
                    <div className="text-4xl sm:text-6xl">{gameState.crashed ? '💥' : '🚀'}</div>
                  </motion.div>
                  
                  {/* Multiplier Display */}
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    animate={{ scale: gameState.isActive ? [1, 1.1, 1] : 1 }}
                    transition={{ repeat: gameState.isActive ? Infinity : 0, duration: 0.5 }}
                  >
                    <div className="text-center">
                      <div className="text-5xl sm:text-6xl font-bold text-white mb-2">
                        {gameState.multiplier.toFixed(2)}x
                      </div>
                      <div className="text-base sm:text-lg text-gray-300 bg-gray-900/50 px-4 py-2 rounded-full">
                        {gameState.isPaused
                          ? 'Waiting for next round...'
                          : gameState.isActive
                          ? gameState.crashed
                            ? 'Crashed!'
                            : 'Flying...'
                          : 'Waiting for next round...'}
                      </div>
                    </div>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Betting Panel and Players List */}
          <div className="space-y-4 sm:space-y-6">
            {/* User Balance */}
            {user && (
              <motion.div
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-gray-800/90 border-gray-700 backdrop-blur-sm">
                  <CardHeader className="pb-2 sm:pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white text-base sm:text-lg flex items-center">
                        <DollarSign className="mr-2 h-4 sm:h-5 w-4 sm:w-5" />
                        Balance
                      </CardTitle>
                      {isBetting && (
                        <Badge variant="secondary" className="text-xs">
                          BET PLACED
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <motion.div
                      className="text-2xl sm:text-3xl font-bold text-green-400"
                      key={balance?.balance}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      ₹{balance?.balance?.toFixed(2) || '0.00'}
                    </motion.div>
                    {isBetting && (
                      <div className="mt-2 text-sm text-gray-300">
                        <div>Potential Win: <span className="text-yellow-400">₹{(betAmount * gameState.multiplier).toFixed(2)}</span></div>
                        <div>Auto Cashout: <span className="text-blue-400">{autoCashout}x</span></div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Betting Controls */}
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-gray-800/90 border-gray-700 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white text-base sm:text-lg">Place Bet</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-xs sm:text-sm text-gray-300 mb-2 block">
                      Bet Amount (₹)
                    </label>
                    <Input
                      type="number"
                      value={betAmount}
                      onChange={(e) => setBetAmount(Number(e.target.value))}
                      min="1"
                      max="10000"
                      className="bg-gray-700 border-gray-600 text-white text-sm sm:text-base"
                      disabled={isBetting || gameState.isActive}
                    />
                    <div className="flex gap-2 mt-2">
                      {[10, 50, 100, 500].map((amount) => (
                        <Button
                          key={amount}
                          variant="outline"
                          size="sm"
                          className="text-xs bg-gray-700 hover:bg-gray-600 text-white"
                          onClick={() => setBetAmount(amount)}
                          disabled={isBetting || gameState.isActive}
                        >
                          ₹{amount}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs sm:text-sm text-gray-300 mb-2 block">
                      Auto Cash Out (optional)
                    </label>
                    <Input
                      type="number"
                      value={autoCashout}
                      onChange={(e) => setAutoCashout(Number(e.target.value))}
                      min="1.01"
                      step="0.01"
                      className="bg-gray-700 border-gray-600 text-white text-sm sm:text-base"
                      placeholder="2.00x"
                      disabled={isBetting}
                    />
                    <div className="flex gap-2 mt-2">
                      {[1.5, 2, 3, 5].map((multiplier) => (
                        <Button
                          key={multiplier}
                          variant="outline"
                          size="sm"
                          className="text-xs bg-gray-700 hover:bg-gray-600 text-white"
                          onClick={() => setAutoCashout(multiplier)}
                          disabled={isBetting}
                        >
                          {multiplier}x
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {!isBetting || gameState.crashed ? (
                      <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap" className="flex-1">
                        <Button
                          onClick={handlePlaceBet}
                          disabled={placeBetMutation.isPending || gameState.isActive || !isConnected}
                          className="w-full bg-green-600 hover:bg-green-700 text-sm sm:text-base h-12"
                          size="lg"
                        >
                          {placeBetMutation.isPending ? (
                            <span className="flex items-center gap-2">
                              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Placing Bet...
                            </span>
                          ) : (
                            `Place Bet ₹${betAmount}`
                          )}
                        </Button>
                      </motion.div>
                    ) : (
                      <>
                        <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap" className="flex-1">
                          <Button
                            onClick={handleCashOut}
                            disabled={cashOutMutation.isPending || gameState.crashed || !gameState.isActive}
                            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold text-sm sm:text-base h-12"
                            size="lg"
                          >
                            {cashOutMutation.isPending ? (
                              <span className="flex items-center gap-2">
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Cashing Out...
                              </span>
                            ) : (
                              `Cash Out ₹${(betAmount * gameState.multiplier).toFixed(2)}`
                            )}
                          </Button>
                        </motion.div>
                        <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap" className="flex-1">
                          <Button
                            onClick={handleCashOut}
                            disabled={cashOutMutation.isPending || gameState.crashed || !gameState.isActive}
                            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold text-sm sm:text-base h-12"
                            size="lg"
                          >
                            {cashOutMutation.isPending ? (
                              <span className="flex items-center gap-2">
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Cashing Out...
                              </span>
                            ) : (
                              `Cash Out ₹${(betAmount * gameState.multiplier).toFixed(2)}`
                            )}
                          </Button>
                        </motion.div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Players List */}
            <motion.div
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-gray-800/90 border-gray-700 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white text-base sm:text-lg flex items-center">
                    <Users className="mr-2 h-4 sm:h-5 w-4 sm:w-5" />
                    Players ({gameState.players?.length || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                    {gameState.players?.length > 0 ? (
                      gameState.players.map((player, index) => (
                        <motion.div
                          key={player.username}
                          custom={index}
                          variants={playerVariants}
                          initial="hidden"
                          animate="visible"
                          className="flex justify-between items-center text-sm p-2 bg-gray-700/50 rounded-lg"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs">
                              {player.username.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-gray-300">{player.username}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-yellow-400 font-medium">₹{player.betAmount}</span>
                            {player.cashedOut ? (
                              <Badge variant="secondary" className="text-xs">
                                {player.cashoutMultiplier}x
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs">
                                Playing
                              </Badge>
                            )}
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-gray-400 text-sm">No players in current round</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        {/* Game Rules */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.4 }}
          className="mt-6 sm:mt-8"
        >
          <Card className="bg-gray-800/90 border-gray-700 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-400" />
                <CardTitle className="text-white text-base sm:text-lg">How to Play Rocket Crash</CardTitle>
              </div>
              <CardDescription className="text-gray-400 text-sm">
                Understand the game mechanics to maximize your winnings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                {[
                  {
                    icon: '1️⃣',
                    title: 'Place Your Bet',
                    text: 'Choose your bet amount and set an optional auto cash-out multiplier before the round starts.',
                  },
                  {
                    icon: '🚀',
                    title: 'Watch the Rocket',
                    text: 'The rocket will launch and the multiplier will increase from 1.00x upwards. Watch it carefully!',
                  },
                  {
                    icon: '💰',
                    title: 'Cash Out',
                    text: 'Click Cash Out to secure your winnings (bet × multiplier) before the rocket crashes.',
                  },
                ].map((rule, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="bg-gray-700/30 p-4 rounded-lg"
                  >
                    <div className="text-2xl mb-2">{rule.icon}</div>
                    <h4 className="font-semibold text-white mb-2 text-sm sm:text-base">{rule.title}</h4>
                    <p className="text-gray-300 text-xs sm:text-sm">{rule.text}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <style jsx global>{`
        @keyframes twinkle {
          0% { opacity: 0.3; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}