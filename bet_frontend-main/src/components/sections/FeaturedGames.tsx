import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { link } from "fs";
import { Users, Trophy, Coins } from "lucide-react";

const featuredGames = [
  {
    id: 1,
    title: "Rocket Crash",
    description: "Watch the rocket soar and cash out before it crashes!",
    image: "https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
    players: "1,234 playing",
    status: "Live",
    link: "/games/rocket-crash",
    statusColor: "bg-green-500",
    icon: "🚀",
  },
  {
    id: 2,
    title: "Spin & Win",
    description: "Spin the wheel for instant prizes and jackpots!",
    image: "https://images.unsplash.com/photo-1596838132731-3301c3fd4317?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
    maxWin: "Max Win: $50,000",
    icon: "🎯",
    statusColor: "bg-casino-gold",
    link: "/games/spin-win",
  },
  {
    id: 3,
    title: "Blackjack",
    description: "Classic 21 with multiple tables and side bets",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
    minBet: "Min bet: $5",
    status: "Hot",
    statusColor: "bg-red-500",
    icon: "♠️",
    link: "/games/blackjack",
  },
];

export function FeaturedGames() {
  return (
    <section className="py-20 bg-casino-navy/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold text-white">Featured Games</h2>
          <p className="text-xl text-gray-400">
            Experience the most popular casino games with real-time multiplayer action
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
          {featuredGames.map((game) => (
            <a href={game.link} key={game.id}>
            <Card
              key={game.id}
              className="bg-casino-navy border border-casino-blue/30 rounded-2xl overflow-hidden hover:border-casino-gold/50 transition-all duration-300 group"
            >
              {/* Game Image */}
              <div className="h-48 bg-gradient-to-br from-casino-dark to-casino-blue/20 relative overflow-hidden">
                <img
                  src={game.image}
                  alt={game.title}
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-casino-dark/80 to-transparent"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-2">{game.icon}</div>
                    <div className="text-2xl font-bold text-casino-gold">{game.title}</div>
                  </div>
                </div>
                {game.status && (
                  <div className={`absolute top-4 right-4 ${game.statusColor} text-white px-3 py-1 rounded-full text-sm font-medium`}>
                    {game.status}
                  </div>
                )}
              </div>

              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-white mb-2">{game.title}</h3>
                <p className="text-gray-400 mb-4">{game.description}</p>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-400 flex items-center gap-1">
                    {game.players && (
                      <>
                        <Users className="h-4 w-4" />
                        {game.players}
                      </>
                    )}
                    {game.maxWin && (
                      <>
                        <Trophy className="h-4 w-4" />
                        {game.maxWin}
                      </>
                    )}
                    {game.minBet && (
                      <>
                        <Coins className="h-4 w-4" />
                        {game.minBet}
                      </>
                    )}
                  </div>
                  <Button className="bg-gradient-to-r from-casino-blue to-casino-gold text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300">
                    Play Now
                  </Button>
                </div>
              </CardContent>
            </Card>
              </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedGames;
