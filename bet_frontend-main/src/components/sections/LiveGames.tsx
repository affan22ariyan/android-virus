import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const liveGames = [
  {
    id: 1,
    title: "European Roulette",
    dealer: "Sarah",
    table: "Table 1",
    viewers: "234 watching",
    image: "https://images.unsplash.com/photo-1511193311914-0346f16efe90?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
    buttonColor: "from-red-500 to-red-600",
  },
  {
    id: 2,
    title: "Classic Blackjack",
    dealer: "Mike",
    table: "Table 2",
    viewers: "187 watching",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
    buttonColor: "from-casino-green to-green-600",
  },
  {
    id: 3,
    title: "Speed Baccarat",
    dealer: "Emma",
    table: "VIP",
    viewers: "156 watching",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
    buttonColor: "from-casino-gold to-yellow-600",
  },
  {
    id: 4,
    title: "Texas Hold'em",
    dealer: "Alex",
    table: "Table 1",
    viewers: "298 watching",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
    buttonColor: "from-purple-500 to-purple-600",
  },
];

export default function LiveGames() {
  return (
    <section className="py-20 bg-casino-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold text-white">Live Dealer Games</h2>
          <p className="text-xl text-gray-400">
            Real dealers, real-time action, authentic casino experience
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {liveGames.map((game) => (
            <Card
              key={game.id}
              className="bg-casino-navy border border-casino-blue/30 rounded-xl overflow-hidden hover:border-casino-gold/50 transition-all duration-300"
            >
              {/* Game Stream */}
              <div className="relative h-40">
                <img
                  src={game.image}
                  alt={game.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-casino-dark/60 to-transparent"></div>
                
                {/* Live Indicator */}
                <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-medium flex items-center">
                  <div className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse"></div>
                  LIVE
                </div>
                
                {/* Game Title */}
                <div className="absolute bottom-2 left-2 text-white text-sm font-medium">
                  {game.title}
                </div>
                
                {/* Viewer Count */}
                <div className="absolute bottom-2 right-2 text-white text-xs">
                  {game.viewers}
                </div>
              </div>

              <CardContent className="p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-white font-medium">{game.title}</span>
                  <span className="text-casino-gold text-sm">{game.table}</span>
                </div>
                <div className="text-gray-400 text-sm mb-3">Dealer: {game.dealer}</div>
                <Button className={`w-full bg-gradient-to-r ${game.buttonColor} text-white py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300`}>
                  Join Game
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
