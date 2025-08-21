import React, { useState, useEffect } from 'react';
import { 
  Menu, X, ChevronDown, Play, Star, Trophy, 
  DollarSign, Gift, Shield, Clock, Phone, 
  Mail, MapPin, Facebook, Twitter, Instagram,
  Download, Smartphone, Users, Award,
  Zap, Target, TrendingUp, Lock
} from 'lucide-react';

const Eeg88 = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [language, setLanguage] = useState('bn');
  const [activeTab, setActiveTab] = useState('sports');
  const [currentSlide, setCurrentSlide] = useState(0);

  // Language content
  const content = {
    bn: {
      nav: {
        home: 'হোম',
        sports: 'ক্রিকেট',
        casino: 'ক্যাসিনো', 
        live: 'লাইভ',
        promotions: 'প্রমোশন',
        support: 'সাপোর্ট'
      },
      hero: {
        title: 'বাংলাদেশের প্রিমিয়াম ক্রিকেট এক্সচেঞ্জ',
        subtitle: 'লাইভ ক্যাসিনো ও স্পোর্টস বেটিং',
        description: '২৪/৭ সেবা সহ বাংলাদেশের সেরা ক্রিকেট বেটিং ও অনলাইন ক্যাসিনোর অভিজ্ঞতা নিন',
        register: 'রেজিস্টার করুন',
        login: 'লগইন'
      },
      features: {
        title: 'কেন eeg88?',
        secure: 'নিরাপদ ও নির্ভরযোগ্য',
        support: '২৪/৭ গ্রাহক সেবা',
        bonus: 'আকর্ষণীয় বোনাস',
        fast: 'দ্রুত জমা ও উত্তোলন'
      },
      games: {
        title: 'জনপ্রিয় গেমস',
        cricket: 'ক্রিকেট বেটিং',
        liveCasino: 'লাইভ ক্যাসিনো',
        slots: 'স্লট গেমস',
        crazyTime: 'ক্রেজি টাইম'
      }
    },
    en: {
      nav: {
        home: 'Home',
        sports: 'Cricket',
        casino: 'Casino',
        live: 'Live',
        promotions: 'Promotions',
        support: 'Support'
      },
      hero: {
        title: 'Premium Cricket Exchange Bangladesh',
        subtitle: 'Live Casino & Sports Betting',
        description: 'Experience the best Cricket Betting and Online Casino in Bangladesh with 24/7 Service',
        register: 'Register',
        login: 'Login'
      },
      features: {
        title: 'Why eeg88?',
        secure: 'Safe & Secure',
        support: '24/7 Customer Support',
        bonus: 'Exciting Bonuses',
        fast: 'Fast Deposits & Withdrawals'
      },
      games: {
        title: 'Popular Games',
        cricket: 'Cricket Betting',
        liveCasino: 'Live Casino',
        slots: 'Slot Games',
        crazyTime: 'Crazy Time'
      }
    }
  };

  const t = content[language];

  // Carousel slides
  const slides = [
    {
      bg: 'bg-gradient-to-r from-green-600 to-blue-600',
      title: language === 'bn' ? 'ক্রিকেট বেটিং বোনাস' : 'Cricket Betting Bonus',
      subtitle: language === 'bn' ? '১০০% পর্যন্ত বোনাস পান' : 'Get up to 100% Bonus',
      image: '🏏'
    },
    {
      bg: 'bg-gradient-to-r from-purple-600 to-pink-600',
      title: language === 'bn' ? 'লাইভ ক্যাসিনো' : 'Live Casino',
      subtitle: language === 'bn' ? 'রিয়েল ডিলারের সাথে খেলুন' : 'Play with Real Dealers',
      image: '🎰'
    },
    {
      bg: 'bg-gradient-to-r from-orange-600 to-red-600',
      title: language === 'bn' ? 'ক্রেজি টাইম' : 'Crazy Time',
      subtitle: language === 'bn' ? 'জয়ের সুযোগ বেশি' : 'More Chances to Win',
      image: '🎡'
    }
  ];

  // Auto-slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-black/90 backdrop-blur-sm fixed w-full z-50 border-b border-yellow-500/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center font-bold text-black">
                E88
              </div>
              <div>
                <h1 className="text-xl font-bold text-yellow-400">eeg88</h1>
                <p className="text-xs text-gray-400">Premium Exchange</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              {Object.entries(t.nav).map(([key, value]) => (
                <a 
                  key={key}
                  href={`#${key}`} 
                  className="hover:text-yellow-400 transition-colors relative group"
                >
                  {value}
                  <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-yellow-400 group-hover:w-full transition-all"></span>
                </a>
              ))}
            </nav>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              {/* Language Toggle */}
              <button 
                onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
                className="px-3 py-1 bg-yellow-500/20 rounded-lg text-yellow-400 hover:bg-yellow-500/30 transition-colors"
              >
                {language === 'bn' ? 'EN' : 'বাং'}
              </button>

              {/* Login/Register */}
              <div className="hidden md:flex items-center space-x-2">
                <button className="px-4 py-2 border border-yellow-500 text-yellow-400 rounded-lg hover:bg-yellow-500 hover:text-black transition-colors">
                  {t.hero.login}
                </button>
                <button className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-orange-400 transition-all">
                  {t.hero.register}
                </button>
              </div>

              {/* Mobile Menu Button */}
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden bg-black/95 backdrop-blur-sm border-t border-yellow-500/20">
            <div className="container mx-auto px-4 py-4">
              <nav className="space-y-4">
                {Object.entries(t.nav).map(([key, value]) => (
                  <a 
                    key={key}
                    href={`#${key}`} 
                    className="block py-2 hover:text-yellow-400 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {value}
                  </a>
                ))}
                <div className="pt-4 border-t border-gray-700 space-y-2">
                  <button className="w-full px-4 py-2 border border-yellow-500 text-yellow-400 rounded-lg">
                    {t.hero.login}
                  </button>
                  <button className="w-full px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg">
                    {t.hero.register}
                  </button>
                </div>
              </nav>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-16 min-h-screen flex items-center bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" 
             style={{backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`}}>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                  <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                    {t.hero.title}
                  </span>
                </h1>
                <p className="text-xl text-gray-300 mb-6">
                  {t.hero.subtitle}
                </p>
                <p className="text-gray-400 text-lg">
                  {t.hero.description}
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold rounded-xl hover:from-yellow-400 hover:to-orange-400 transition-all transform hover:scale-105 shadow-lg">
                  <div className="flex items-center justify-center space-x-2">
                    <Trophy size={20} />
                    <span>{t.hero.register}</span>
                  </div>
                </button>
                <button className="px-8 py-4 border-2 border-yellow-500 text-yellow-400 font-semibold rounded-xl hover:bg-yellow-500 hover:text-black transition-all">
                  {t.hero.login}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8">
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">24/7</div>
                  <div className="text-sm text-gray-400">Support</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">100%</div>
                  <div className="text-sm text-gray-400">Safe</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">50K+</div>
                  <div className="text-sm text-gray-400">Users</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">Fast</div>
                  <div className="text-sm text-gray-400">Payouts</div>
                </div>
              </div>
            </div>

            {/* Carousel */}
            <div className="relative">
              <div className="relative h-96 rounded-2xl overflow-hidden shadow-2xl">
                {slides.map((slide, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 transition-transform duration-500 ${
                      index === currentSlide ? 'translate-x-0' : 
                      index < currentSlide ? '-translate-x-full' : 'translate-x-full'
                    }`}
                  >
                    <div className={`h-full flex items-center justify-center ${slide.bg} relative`}>
                      <div className="text-center space-y-4">
                        <div className="text-6xl">{slide.image}</div>
                        <h3 className="text-2xl font-bold">{slide.title}</h3>
                        <p className="text-lg opacity-90">{slide.subtitle}</p>
                      </div>
                      <div className="absolute inset-0 bg-black/20"></div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Carousel Indicators */}
              <div className="flex justify-center space-x-2 mt-4">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentSlide ? 'bg-yellow-400' : 'bg-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-800/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              {t.features.title}
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-yellow-400 to-orange-500 mx-auto"></div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Shield, title: t.features.secure, desc: language === 'bn' ? 'SSL এনক্রিপশন সুরক্ষা' : 'SSL Encryption Security' },
              { icon: Clock, title: t.features.support, desc: language === 'bn' ? 'সর্বদা আপনার সেবায়' : 'Always at your service' },
              { icon: Gift, title: t.features.bonus, desc: language === 'bn' ? 'দৈনিক বোনাস ও অফার' : 'Daily bonuses & offers' },
              { icon: Zap, title: t.features.fast, desc: language === 'bn' ? 'তাৎক্ষণিক লেনদেন' : 'Instant transactions' }
            ].map((feature, index) => (
              <div key={index} className="bg-gray-900/50 p-8 rounded-2xl border border-gray-700 hover:border-yellow-500/30 transition-all group hover:transform hover:scale-105">
                <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon size={32} className="text-black" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-yellow-400">{feature.title}</h3>
                <p className="text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className="py-20 bg-gradient-to-b from-gray-800/50 to-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              {t.games.title}
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-yellow-400 to-orange-500 mx-auto"></div>
          </div>

          {/* Game Categories */}
          <div className="flex justify-center mb-12">
            <div className="bg-gray-800 p-2 rounded-2xl">
              {[
                { id: 'sports', label: language === 'bn' ? 'স্পোর্টস' : 'Sports', icon: Trophy },
                { id: 'casino', label: language === 'bn' ? 'ক্যাসিনো' : 'Casino', icon: Star },
                { id: 'live', label: language === 'bn' ? 'লাইভ' : 'Live', icon: Play },
                { id: 'slots', label: language === 'bn' ? 'স্লটস' : 'Slots', icon: Target }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`px-6 py-3 rounded-xl transition-all flex items-center space-x-2 ${
                    activeTab === id 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Game Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((game) => (
              <div key={game} className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-700 hover:border-yellow-500/30 transition-all group hover:transform hover:scale-105">
                <div className="h-48 bg-gradient-to-br from-blue-600 to-purple-600 relative flex items-center justify-center">
                  <div className="text-4xl">🎮</div>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button className="bg-yellow-500 text-black px-6 py-2 rounded-lg font-semibold">
                      {language === 'bn' ? 'খেলুন' : 'Play Now'}
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2">Game {game}</h3>
                  <p className="text-gray-400 text-sm">
                    {language === 'bn' ? 'জয়ের সুযোগ বেশি' : 'High winning chances'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-20 bg-black/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { number: '50,000+', label: language === 'bn' ? 'সক্রিয় ব্যবহারকারী' : 'Active Users', icon: Users },
              { number: '₹10M+', label: language === 'bn' ? 'মাসিক পেআউট' : 'Monthly Payouts', icon: DollarSign },
              { number: '99.9%', label: language === 'bn' ? 'আপটাইম' : 'Uptime', icon: TrendingUp },
              { number: '4.8/5', label: language === 'bn' ? 'ব্যবহারকারী রেটিং' : 'User Rating', icon: Award }
            ].map((stat, index) => (
              <div key={index} className="space-y-4">
                <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto">
                  <stat.icon size={32} className="text-black" />
                </div>
                <div className="text-3xl font-bold text-yellow-400">{stat.number}</div>
                <div className="text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center font-bold text-black">
                  E88
                </div>
                <div>
                  <h3 className="text-xl font-bold text-yellow-400">eeg88</h3>
                  <p className="text-sm text-gray-400">Premium Exchange</p>
                </div>
              </div>
              <p className="text-gray-400">
                {language === 'bn' 
                  ? 'বাংলাদেশের সবচেয়ে নির্ভরযোগ্য ক্রিকেট বেটিং ও অনলাইন ক্যাসিনো প্ল্যাটফর্ম।'
                  : 'Bangladesh\'s most trusted cricket betting and online casino platform.'
                }
              </p>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6 text-yellow-400">
                {language === 'bn' ? 'দ্রুত লিংক' : 'Quick Links'}
              </h4>
              <ul className="space-y-3 text-gray-400">
                {Object.values(t.nav).map((item, index) => (
                  <li key={index}>
                    <a href="#" className="hover:text-yellow-400 transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6 text-yellow-400">
                {language === 'bn' ? 'যোগাযোগ' : 'Contact'}
              </h4>
              <div className="space-y-3 text-gray-400">
                <div className="flex items-center space-x-3">
                  <Phone size={16} />
                  <span>+880 1XXX-XXXXXX</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail size={16} />
                  <span>support@eeg88.com</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock size={16} />
                  <span>24/7 Support</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6 text-yellow-400">
                {language === 'bn' ? 'সোশ্যাল মিডিয়া' : 'Follow Us'}
              </h4>
              <div className="flex space-x-4">
                {[Facebook, Twitter, Instagram].map((Icon, index) => (
                  <a 
                    key={index}
                    href="#" 
                    className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-yellow-500 hover:text-black transition-colors"
                  >
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Eeg88;
