import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Home, Clock } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-casino-dark-gradient">
      <div className="text-center space-y-6 p-8">
        <div className="space-y-4">
          <div className="relative">
            <h1 className="text-9xl font-bold text-casino-yellow/30">404</h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <Clock className="w-24 h-24 text-casino-yellow animate-pulse" />
            </div>
          </div>
          <h2 className="text-4xl font-bold text-casino-yellow">Coming Soon!</h2>
          <p className="text-xl text-casino-blue max-w-md mx-auto">
            This feature is currently under development and will be available soon.
          </p>
          <div className="text-sm text-gray-400">
            Stay tuned for exciting new games and features!
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button className="bg-casino-yellow hover:bg-casino-yellow/80 text-black font-bold">
              <Home className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <Button 
            variant="outline" 
            className="border-casino-blue text-casino-blue hover:bg-casino-blue/10"
          >
            <Clock className="w-4 h-4 mr-2" />
            Notify Me
          </Button>
        </div>
        
        <div className="mt-8 p-4 bg-slate-800/50 rounded-lg border border-casino-yellow/20">
          <p className="text-casino-yellow font-semibold">🚀 Upcoming Features:</p>
          <ul className="text-gray-300 text-sm mt-2 space-y-1">
            <li>• Live Dealer Games</li>
            <li>• Sports Betting</li>
            <li>• Tournaments</li>
            <li>• VIP Rewards</li>
          </ul>
        </div>
      </div>
    </div>
  );
}