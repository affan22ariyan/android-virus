import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Crown, Wallet, User, Menu, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function Navbar() {
  const { user, logoutMutation } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: balance } = useQuery({
    queryKey: ["/api/wallet/balance"],
    enabled: !!user,
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <nav className="bg-casino-navy/95 backdrop-blur-sm border-b border-casino-blue/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-casino-blue to-casino-gold rounded-lg flex items-center justify-center">
              <Crown className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-casino-blue to-casino-gold bg-clip-text text-transparent">
              BABU88
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-white hover:text-casino-gold transition-colors">
              Casino
            </a>
            <a href="#" className="text-white hover:text-casino-gold transition-colors">
              Live Games
            </a>
            <a href="#" className="text-white hover:text-casino-gold transition-colors">
              Sports
            </a>
            <a href="#" className="text-white hover:text-casino-gold transition-colors">
              Promotions
            </a>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {user && (
              <div className="hidden sm:flex items-center space-x-2 bg-casino-navy border border-casino-blue/30 rounded-lg px-3 py-2">
                <Wallet className="h-4 w-4 text-casino-gold" />
                <span className="text-sm font-medium text-white">
                  ${balance?.balance || "0.00"}
                </span>
              </div>
            )}
            
            <Button className="bg-gradient-to-r from-casino-blue to-casino-gold text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300">
              <Wallet className="h-4 w-4 mr-2" />
              Deposit
            </Button>
            
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="p-2 hover:bg-casino-navy rounded-lg transition-colors"
            >
              <User className="h-5 w-5 text-casino-gold" />
            </Button>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 hover:bg-casino-navy rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5 text-white" />
              ) : (
                <Menu className="h-5 w-5 text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-casino-blue/20 py-4">
            <div className="space-y-2">
              <a href="#" className="block px-4 py-2 text-white hover:text-casino-gold transition-colors">
                Casino
              </a>
              <a href="#" className="block px-4 py-2 text-white hover:text-casino-gold transition-colors">
                Live Games
              </a>
              <a href="#" className="block px-4 py-2 text-white hover:text-casino-gold transition-colors">
                Sports
              </a>
              <a href="#" className="block px-4 py-2 text-white hover:text-casino-gold transition-colors">
                Promotions
              </a>
              {user && (
                <div className="px-4 py-2 flex items-center space-x-2 bg-casino-navy border border-casino-blue/30 rounded-lg mx-4">
                  <Wallet className="h-4 w-4 text-casino-gold" />
                  <span className="text-sm font-medium text-white">
                    ${balance?.balance || "0.00"}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
