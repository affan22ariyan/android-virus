import { useState } from 'react';
import { Menu, X, User, ChevronDown } from 'lucide-react';
import { Link } from './ui/Link';
import { useAuth } from '@/hooks/use-auth';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [language, setLanguage] = useState('en');
  const { user, logoutMutation } = useAuth();

  const menuItems = [
    { name: language === 'bn' ? 'হোম' : 'Home', href: '/' },
    { name: language === 'bn' ? 'স্পিন' : 'Spin', href: '/games/spin-win' },
    { name: language === 'bn' ? 'লাইভ ক্যাসিনো' : 'Live Casino', href: '/games/jackpot' },
    { name: language === 'bn' ? 'টেবিল গেমস' : 'Table Games', href: '/games/roulette' },
    { name: language === 'bn' ? 'ক্র্যাশ' : 'Crash', href: '/games/rocket-crash' },
    { name: language === 'bn' ? 'সাপোর্ট' : 'Support', href: '#support' },
  ];

  const handleLogout = () => {
    logoutMutation.mutate();
    window.location.href = '/auth'; // Redirect to home after logout
  };

  return (
    <header className="bg-black/90 backdrop-blur-sm fixed w-full z-50 border-b border-yellow-500/20">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center font-bold text-black">
              B88
            </div>
            <div>
              <h1 className="text-xl font-bold text-yellow-400">BABU88</h1>
              <p className="text-xs text-gray-400">Premium Exchange</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8 m-5">
            {menuItems.map((item) => (
              <Link 
                key={item.name}
                href={item.href} 
                className="hover:text-yellow-400 transition-colors relative group text-white"
              >
                {item.name}
                <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-yellow-400 group-hover:w-full transition-all"></span>
              </Link>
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

            {/* Authentication buttons */}
            <div className="hidden md:flex items-center space-x-2">
              {user ? (
                <div className="flex items-center space-x-4">
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      className="bg-red-600 text-white hover:bg-red-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      {language === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}
                    </Link>
                  )}
                  <Link
                    href="/affiliate"
                    className="bg-purple-600 text-white hover:bg-purple-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    {language === 'bn' ? 'অ্যাফিলিয়েট' : 'Affiliate'}
                  </Link>
                  <Link
                    href="/dashboard"
                    className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    {language === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard'}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 border border-yellow-500 text-yellow-400 rounded-lg hover:bg-yellow-500 hover:text-black transition-colors"
                  >
                    {language === 'bn' ? 'লগআউট' : 'Logout'}
                  </button>
                </div>
              ) : (
                <>
                  <Link
                    href="/auth"
                    className="px-4 py-2 border border-yellow-500 text-yellow-400 rounded-lg hover:bg-yellow-500 hover:text-black transition-colors"
                  >
                    {language === 'bn' ? 'লগইন' : 'Login'}
                  </Link>
                  <Link
                    href="/auth"
                    className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-orange-400 transition-all"
                  >
                    {language === 'bn' ? 'রেজিস্টার করুন' : 'Register'}
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-white"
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
              {menuItems.map((item) => (
                <Link 
                  key={item.name}
                  href={item.href} 
                  className="block py-2 hover:text-yellow-400 transition-colors text-white"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="pt-4 border-t border-gray-700 space-y-2">
                {user ? (
                  <>
                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-yellow-400 transition-colors"
                      >
                        {language === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel'}
                      </Link>
                    )}
                    <Link
                      href="/affiliate"
                      className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-yellow-400 transition-colors"
                    >
                      {language === 'bn' ? 'অ্যাফিলিয়েট' : 'Affiliate'}
                    </Link>
                    <Link
                      href="/dashboard"
                      className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-yellow-400 transition-colors"
                    >
                      {language === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard'}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-white hover:text-yellow-400 transition-colors"
                    >
                      {language === 'bn' ? 'লগআউট' : 'Logout'}
                    </button>
                  </>
                ) : (
                  <>
                    <button className="w-full px-4 py-2 border border-yellow-500 text-yellow-400 rounded-lg">
                      <Link href="/auth" className="block">
                        {language === 'bn' ? 'লগইন' : 'Login'}
                      </Link>
                    </button>
                    <button className="w-full px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg">
                      <Link href="/auth" className="block">
                        {language === 'bn' ? 'রেজিস্টার করুন' : 'Register'}
                      </Link>
                    </button>
                  </>
                )}
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}