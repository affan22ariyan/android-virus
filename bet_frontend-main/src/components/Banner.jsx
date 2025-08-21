import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Trophy, Star, Gift } from 'lucide-react';
import { Link } from './ui/Link';

export default function Banner() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  
  const slides = [
    {
      id: 1,
      bg: 'bg-gradient-to-r from-green-600 to-blue-600',
      title: 'Welcome Bonus Up To ₹10,000',
      description: 'Join now and get a 100% bonus on your first deposit! Experience the ultimate gaming destination.',
      buttonText: 'Claim Now',
      buttonLink: '/auth',
      icon: '🏆',
      badge: 'HOT'
    },
    {
      id: 2,
      bg: 'bg-gradient-to-r from-purple-600 to-pink-600',
      title: 'Live Casino Experience',
      description: 'Play with real dealers in real-time! Immersive gaming experience awaits you.',
      buttonText: 'Play Now',
      buttonLink: '/games/jackpot',
      icon: '🎰',
      badge: 'LIVE'
    },
    {
      id: 3,
      bg: 'bg-gradient-to-r from-orange-600 to-red-600',
      title: 'Sports Betting',
      description: 'Bet on your favorite sports events and win big! More chances to win every day.',
      buttonText: 'Bet Now',
      buttonLink: '/games/spin-win',
      icon: '⚽',
      badge: 'NEW'
    },
  ];

  const goToNextSlide = useCallback(() => {
    setCurrentSlide((prevSlide) => (prevSlide === slides.length - 1 ? 0 : prevSlide + 1));
  }, [slides.length]);

  const goToPrevSlide = () => {
    setCurrentSlide((prevSlide) => (prevSlide === 0 ? slides.length - 1 : prevSlide - 1));
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  useEffect(() => {
    let interval;
    if (isAutoPlaying) {
      interval = setInterval(goToNextSlide, 5000);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, goToNextSlide]);

  return (
    <div className="relative h-[70vh] max-h-[600px] overflow-hidden bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10" 
           style={{backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}>
      </div>

      {/* Slides */}
      <div className="h-full relative">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-transform duration-500 ${
              index === currentSlide ? 'translate-x-0' : 
              index < currentSlide ? '-translate-x-full' : 'translate-x-full'
            }`}
          >
            <div className={`h-full flex items-center justify-center ${slide.bg} relative`}>
              <div className="container mx-auto px-4 relative z-10">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                  <div className="space-y-8">
                    <div className="space-y-4">
                      {/* Badge */}
                      <div className="inline-block">
                        <span className={`px-3 py-1 text-xs font-bold rounded-lg ${
                          slide.badge === 'HOT' ? 'bg-red-500 text-white' :
                          slide.badge === 'LIVE' ? 'bg-green-500 text-white' :
                          'bg-blue-500 text-white'
                        }`}>
                          {slide.badge}
                        </span>
                      </div>
                      
                      <h2 className="text-4xl lg:text-6xl font-bold leading-tight text-white">
                        {slide.title}
                      </h2>
                      <p className="text-xl text-gray-200 mb-6">
                        {slide.description}
                      </p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Link
                        href={slide.buttonLink}
                        className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold rounded-xl hover:from-yellow-400 hover:to-orange-400 transition-all transform hover:scale-105 shadow-lg inline-flex items-center justify-center space-x-2"
                      >
                        <Trophy size={20} />
                        <span>{slide.buttonText}</span>
                      </Link>
                      <Link
                        href="/games"
                        className="px-8 py-4 border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-gray-900 transition-all inline-flex items-center justify-center"
                      >
                        Explore Games
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-400">24/7</div>
                        <div className="text-sm text-gray-300">Support</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-400">100%</div>
                        <div className="text-sm text-gray-300">Safe</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-400">50K+</div>
                        <div className="text-sm text-gray-300">Users</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-400">Fast</div>
                        <div className="text-sm text-gray-300">Payouts</div>
                      </div>
                    </div>
                  </div>

                  {/* Slide Icon/Visual */}
                  <div className="text-center">
                    <div className="w-64 h-64 mx-auto bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-sm">
                      <div className="text-8xl">{slide.icon}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 bg-black/20"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrevSlide}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-30 bg-black/30 hover:bg-black/50 text-white p-3 rounded-full transition-colors backdrop-blur-sm"
        aria-label="Previous slide"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={goToNextSlide}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 bg-black/30 hover:bg-black/50 text-white p-3 rounded-full transition-colors backdrop-blur-sm"
        aria-label="Next slide"
      >
        <ChevronRight size={24} />
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30 flex space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentSlide ? 'bg-yellow-400' : 'bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}