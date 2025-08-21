import { Button } from "@/components/ui/button";
import { TrendingUp, Users, Target } from "lucide-react";
import RocketCrash from "@/components/games/RocketCrash";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen bg-gradient-to-br from-casino-dark via-casino-navy to-casino-dark overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1639762681485-074b7f938ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "brightness(0.3)",
          }}
        ></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-200px)]">
          {/* Hero Content */}
          <div className="text-center lg:text-left space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-casino-blue to-casino-gold bg-clip-text text-transparent">
                  Win Big
                </span>
                <br />
                <span className="text-white">Play Smart</span>
              </h1>
              <p className="text-xl text-gray-300 max-w-lg">
                Experience the thrill of premium casino gaming with real-time multiplayer games, instant payouts, and massive jackpots.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button className="bg-gradient-to-r from-casino-blue to-casino-gold text-white px-8 py-4 rounded-xl font-semibold text-lg hover:shadow-2xl hover:scale-105 transition-all duration-300">
                🚀 Start Playing
              </Button>
              <Button
                variant="outline"
                className="border-2 border-casino-blue text-casino-blue px-8 py-4 rounded-xl font-semibold text-lg hover:bg-casino-blue hover:text-white transition-all duration-300"
              >
                ▶️ Watch Demo
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-casino-gold flex items-center justify-center gap-2">
                  <Users className="h-8 w-8" />
                  12,543
                </div>
                <div className="text-sm text-gray-400">Active Players</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-casino-gold flex items-center justify-center gap-2">
                  <TrendingUp className="h-8 w-8" />
                  $2.1M
                </div>
                <div className="text-sm text-gray-400">Daily Winnings</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-casino-gold flex items-center justify-center gap-2">
                  <Target className="h-8 w-8" />
                  99.2%
                </div>
                <div className="text-sm text-gray-400">Payout Rate</div>
              </div>
            </div>
          </div>

          {/* Game Preview */}
          <div className="relative">
            <RocketCrash />
          </div>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-20 w-4 h-4 bg-casino-gold rounded-full animate-pulse hidden lg:block"></div>
      <div className="absolute bottom-32 left-20 w-6 h-6 bg-casino-blue rounded-full animate-pulse hidden lg:block"></div>
    </section>
  );
}
