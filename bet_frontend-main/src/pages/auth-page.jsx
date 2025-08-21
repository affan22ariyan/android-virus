import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trophy, Users, Star, Zap } from "lucide-react";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({
    username: "",
    email: "",
    password: "",
    referCode: "",
  });

  // Check for referral code in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    if (refCode) {
      setRegisterData(prev => ({ ...prev, referCode: refCode }));
    }
  }, []);

  // Redirect if already logged in
  if (user) {
    setLocation("/");
    return null;
  }

  const handleLogin = (e) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    registerMutation.mutate(registerData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-black flex flex-col lg:flex-row">
      {/* Left side - Auth Forms - Always first on mobile */}
      <div className="flex-1 flex items-center justify-center p-4 lg:p-8 order-2 lg:order-1">
        <Card className="w-full max-w-md bg-slate-800/80 border-slate-700 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-white mb-2">
              Welcome to BABU88
            </CardTitle>
            <p className="text-slate-300">Your ultimate gaming destination</p>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-2 bg-slate-700">
                <TabsTrigger value="login" className="text-white">
                  Login
                </TabsTrigger>
                <TabsTrigger value="register" className="text-white">
                  Register
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <Input
                      type="text"
                      placeholder="Username"
                      value={loginData.username}
                      onChange={(e) =>
                        setLoginData({ ...loginData, username: e.target.value })
                      }
                      className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <Input
                      type="password"
                      placeholder="Password"
                      value={loginData.password}
                      onChange={(e) =>
                        setLoginData({ ...loginData, password: e.target.value })
                      }
                      className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Login
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <Input
                      type="text"
                      placeholder="Username"
                      value={registerData.username}
                      onChange={(e) =>
                        setRegisterData({
                          ...registerData,
                          username: e.target.value,
                        })
                      }
                      className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <Input
                      type="email"
                      placeholder="Email"
                      value={registerData.email}
                      onChange={(e) =>
                        setRegisterData({
                          ...registerData,
                          email: e.target.value,
                        })
                      }
                      className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <Input
                      type="password"
                      placeholder="Password"
                      value={registerData.password}
                      onChange={(e) =>
                        setRegisterData({
                          ...registerData,
                          password: e.target.value,
                        })
                      }
                      className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                      required
                    />
                  </div>
                  <div>
                    <Input
                      type="text"
                      placeholder="Referral Code (Optional) - Enter for bonus"
                      value={registerData.referCode}
                      onChange={(e) =>
                        setRegisterData({
                          ...registerData,
                          referCode: e.target.value,
                        })
                      }
                      className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                    />
                    <p className="text-xs text-slate-400 mt-1">
                      Enter a friend's referral code to get welcome bonus!
                    </p>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Register
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Right side - Hero Section - Shows above on mobile */}
      <div className="flex-1 flex items-center justify-center p-4 lg:p-8 order-1 lg:order-2">
        <div className="text-center text-white max-w-lg">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            BABU88 Casino
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-slate-300 mb-6 sm:mb-8">
            Experience the thrill of premium online gaming with live dealers,
            instant payouts, and exclusive VIP rewards.
          </p>

          <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-6 sm:mb-8">
            <div className="bg-slate-800/50 p-2 sm:p-4 rounded-lg backdrop-blur-sm">
              <Trophy className="h-6 sm:h-8 w-6 sm:w-8 text-yellow-500 mx-auto mb-1 sm:mb-2" />
              <Badge className="bg-yellow-500 text-black text-xs sm:text-sm">
                100+ Games
              </Badge>
            </div>
            <div className="bg-slate-800/50 p-2 sm:p-4 rounded-lg backdrop-blur-sm">
              <Users className="h-6 sm:h-8 w-6 sm:w-8 text-blue-500 mx-auto mb-1 sm:mb-2" />
              <Badge className="bg-blue-500 text-xs sm:text-sm">Live Dealers</Badge>
            </div>
            <div className="bg-slate-800/50 p-2 sm:p-4 rounded-lg backdrop-blur-sm">
              <Star className="h-6 sm:h-8 w-6 sm:w-8 text-purple-500 mx-auto mb-1 sm:mb-2" />
              <Badge className="bg-purple-500 text-xs sm:text-sm">VIP Rewards</Badge>
            </div>
            <div className="bg-slate-800/50 p-2 sm:p-4 rounded-lg backdrop-blur-sm">
              <Zap className="h-6 sm:h-8 w-6 sm:w-8 text-green-500 mx-auto mb-1 sm:mb-2" />
              <Badge className="bg-green-500 text-xs sm:text-sm">Instant Payouts</Badge>
            </div>
          </div>

          <div className="text-xs sm:text-sm text-slate-400">
            <p>🎰 Slots • 🃏 Blackjack • 🎲 Roulette • 🚀 Crash Games</p>
            <p className="mt-1 sm:mt-2">Join thousands of players winning big daily!</p>
          </div>
        </div>
      </div>
    </div>
  );
}