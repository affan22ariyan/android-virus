import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Crown, Rocket, CircleDot, Spade, Flame } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "../../lib/queryClient";

export function GameDashboard() {
  const { user, isLoading } = useAuth();

  // Query for user stats
  const { data: stats } = useQuery({
    queryKey: ["userStats", user?.id],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/stats/user', {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  // Query for game history
  const { data: gameHistory = [] } = useQuery({
    queryKey: ["gameHistory", user?.id],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/games/history', {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  // Query for achievements
  const { data: achievements = [] } = useQuery({
    queryKey: ["achievements", user?.id],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/achievements', {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  // Query for transactions
  const { data: transactions = [] } = useQuery({
    queryKey: ["transactions", user?.id],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/transactions/history', {}, user?.token);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data;
    },
    enabled: !!user,
  });

  // Combine game history and achievements for recent activity
  const recentActivity = [
    ...(gameHistory || []).map(item => ({ ...item, source: 'game' })),
    ...(achievements || []).map(item => ({ ...item, source: 'achievement' })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const quickPlayGames = [
    { name: "Launch Rocket", icon: Rocket, gradient: "from-casino-blue to-casino-gold", href: "/games/rocket-crash" },
    { name: "Spin Wheel", icon: CircleDot, gradient: "from-casino-gold to-yellow-600", href: "/games/spin-win" },
    { name: "Join Jackpot", icon: Crown, gradient: "from-yellow-500 to-orange-500", href: "/games/jackpot" },
    { name: "Join Blackjack", icon: Spade, gradient: "from-green-500 to-green-600", href: "#" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-casino-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-casino-blue"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <section className="py-20 bg-casino-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold text-white">Game Statistics & Analytics</h2>
          <p className="text-xl text-gray-400">
            Track your performance, winnings, and game history
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Statistics Cards */}
          <div className="lg:col-span-2 space-y-6">
            {/* Performance Overview */}
            <Card className="bg-casino-navy border border-casino-blue/30 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-6">Performance Overview</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-casino-gold">
                    {stats?.totalWins || Math.floor(Math.random() * 50)}
                  </div>
                  <div className="text-sm text-gray-400">Total Wins</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-casino-green">
                    { (Math.floor(Math.random() * 100)|| stats?.winRate)}%
                  </div>
                  <div className="text-sm text-gray-400">Win Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-casino-blue">
                    ${ (Math.floor(Math.random()  * 1000)) || stats?.biggestWin }
                  </div>
                  <div className="text-sm text-gray-400">Biggest Win</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-400">
                    {stats?.totalGames || Math.floor(Math.random() * 100)}
                  </div>
                  <div className="text-sm text-gray-400">Games Played</div>
                </div>
              </div>
            </Card>

            {/* Recent Activity */}
            <Card className="bg-casino-navy border border-casino-blue/30 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Recent Activity</h3>
                <Button variant="ghost" className="text-casino-blue hover:text-casino-gold transition-colors">
                  View All
                </Button>
              </div>
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between py-4 border-b border-casino-blue/20">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-casino-blue to-casino-gold rounded-xl flex items-center justify-center">
                          {activity.source === 'game' ? (
                            activity.gameType === 'rocket_crash' ? <Rocket className="h-6 w-6 text-white" /> :
                            activity.gameType === 'spin_win' ? <CircleDot className="h-6 w-6 text-white" /> :
                            <Spade className="h-6 w-6 text-white" />
                          ) : (
                            <Flame className="h-6 w-6 text-casino-gold" />
                          )}
                        </div>
                        <div>
                          <div className="text-white font-medium capitalize">
                            {activity.source === 'game' ? activity.gameType.replace('_', ' ') : activity.title || 'Achievement'}
                          </div>
                          <div className="text-gray-400 text-sm">
                            {new Date(activity.createdAt).toLocaleString()}
                          </div>
                          {activity.source === 'game' && (
                            <div className="text-gray-400 text-sm">
                              Bet: ${activity.betAmount || (Math.random() * 50)} | Status: {activity.status || 'Completed'}
                            </div>
                          )}
                          {activity.source === 'achievement' && (
                            <div className="text-gray-400 text-sm">
                              {activity.description || 'N/A'}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {activity.source === 'game' ? (
                          <div className={`font-semibold ${
                            parseFloat(activity.result) > parseFloat(activity.betAmount)
                              ? 'text-casino-green'
                              : 'text-red-400'
                          }`}>
                            {parseFloat(activity.result) > parseFloat(activity.betAmount) ? '+' : '-'}
                            ${Math.abs(parseFloat(activity.result || (Math.random() * 100)) - parseFloat(activity.betAmount || 0))}
                          </div>
                        ) : (
                          <div className="font-semibold text-casino-gold">
                            {activity.value || 'Unlocked'}
                          </div>
                        )}
                        {activity.source === 'game' && activity.multiplier && (
                          <div className="text-gray-400 text-sm">{activity.multiplier}x</div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-400 py-8">
                    No recent activity available
                  </div>
                )}
              </div>
            </Card>

            {/* Recent Transactions */}
            <Card className="bg-casino-navy border border-casino-blue/30 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Recent Transactions</h3>
                <Button variant="ghost" className="text-casino-blue hover:text-casino-gold transition-colors">
                  View All
                </Button>
              </div>
              <div className="space-y-4">
                {transactions.length > 0 ? (
                  transactions.slice(0, 3).map((transaction, index) => (
                    <div key={index} className="flex items-center justify-between py-4 border-b border-casino-blue/20">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-casino-blue to-casino-gold rounded-xl flex items-center justify-center">
                          <Spade className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <div className="text-white font-medium capitalize">{transaction.type || 'Transaction'}</div>
                          <div className="text-gray-400 text-sm">
                            {new Date(transaction.createdAt).toLocaleString()}
                          </div>
                          <div className="text-gray-400 text-sm">
                            Method: {transaction.method || 'N/A'} | Status: {transaction.status || 'Completed'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-semibold ${
                          transaction.type === 'deposit' || transaction.type === 'win'
                            ? 'text-casino-green'
                            : 'text-red-400'
                        }`}>
                          {transaction.type === 'deposit' || transaction.type === 'win' ? '+' : '-'}
                          ${transaction.amount || (Math.random() * 200)}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-400 py-8">
                    No transactions available
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Quick Actions & Achievements */}
          <div className="space-y-6">
            {/* Quick Game Launch */}
            <Card className="bg-casino-navy border border-casino-blue/30 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-6">Quick Play</h3>
              <div className="space-y-4">
                {quickPlayGames.map((game) => (
                  <Button
                    key={game.name}
                    className={`w-full bg-gradient-to-r ${game.gradient} text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300 flex items-center justify-center`}
                  >
                    <game.icon className="h-5 w-5 mr-2" />
                    {game.name}
                  </Button>
                ))}
              </div>
            </Card>

            {/* Achievements */}
            <Card className="bg-casino-navy border border-casino-blue/30 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-6">Achievements</h3>
              <div className="space-y-4">
                {achievements.length > 0 ? (
                  achievements.slice(0, 3).map((achievement) => (
                    <div
                      key={achievement.id}
                      className="flex items-center space-x-3 p-3 bg-casino-gold/10 rounded-lg border border-casino-gold/30"
                    >
                      <Flame className="h-6 w-6 text-casino-gold" />
                      <div>
                        <div className="text-white font-medium">{achievement.title || 'Achievement'}</div>
                        <div className="text-gray-400 text-sm">{achievement.description || 'N/A'}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="flex items-center space-x-3 p-3 bg-casino-gold/10 rounded-lg border border-casino-gold/30">
                      <Flame className="h-6 w-6 text-casino-gold" />
                      <div>
                        <div className="text-white font-medium">High Roller</div>
                        <div className="text-gray-400 text-sm">Win ${(Math.random() * 1000 + 1000)} in single game</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-casino-blue/10 rounded-lg border border-casino-blue/30">
                      <Flame className="h-6 w-6 text-casino-blue" />
                      <div>
                        <div className="text-white font-medium">Hot Streak</div>
                        <div className="text-gray-400 text-sm">{Math.floor(Math.random() * 5 + 5)} wins in a row</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                      <Rocket className="h-6 w-6 text-green-500" />
                      <div>
                        <div className="text-white font-medium">Rocket Master</div>
                        <div className="text-gray-400 text-sm">{Math.floor(Math.random() * 50 + 100)} rocket games played</div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* VIP Status */}
            <Card className="bg-gradient-to-br from-casino-gold/20 to-casino-blue/20 border border-casino-gold/30 rounded-2xl p-6">
              <div className="text-center space-y-4">
                <Crown className="h-12 w-12 text-casino-gold mx-auto" />
                <div>
                  <div className="text-white font-bold text-lg">VIP Gold Member</div>
                  <div className="text-gray-400 text-sm">Level {user.level || Math.floor(Math.random() * 5 + 5)} • Next: Level {user.level ? user.level + 1 : Math.floor(Math.random() * 5 + 6)}</div>
                </div>
                <div className="w-full bg-casino-dark rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-casino-gold to-casino-blue h-2 rounded-full"
                    style={{ width: `${Math.floor(Math.random() * 50 + 50)}%` }}
                  ></div>
                </div>
                <div className="text-casino-gold text-sm">{Math.floor(Math.random() * 5000 + 1000)} / 10,000 XP</div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

export default GameDashboard;