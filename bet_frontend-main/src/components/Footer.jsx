import { Link } from './ui/Link';
import { Facebook, Twitter, Instagram, Phone, Mail, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-black py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center font-bold text-black">
                B88
              </div>
              <div>
                <h3 className="text-xl font-bold text-yellow-400">BABU88</h3>
                <p className="text-sm text-gray-400">Premium Exchange</p>
              </div>
            </div>
            <p className="text-gray-400">
              Bangladesh's most trusted cricket betting and online casino platform with 24/7 service and secure gaming experience.
            </p>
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

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-yellow-400">Quick Links</h4>
            <ul className="space-y-3 text-gray-400">
              <li>
                <Link href="/" className="hover:text-yellow-400 transition-colors">Home</Link>
              </li>
              <li>
                <Link href="/games/spin-win" className="hover:text-yellow-400 transition-colors">Spin Games</Link>
              </li>
              <li>
                <Link href="/games/jackpot" className="hover:text-yellow-400 transition-colors">Live Casino</Link>
              </li>
              <li>
                <Link href="/games/roulette" className="hover:text-yellow-400 transition-colors">Table Games</Link>
              </li>
              <li>
                <Link href="/games/rocket-crash" className="hover:text-yellow-400 transition-colors">Crash Games</Link>
              </li>
            </ul>
          </div>

          {/* Games Categories */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-yellow-400">Game Categories</h4>
            <ul className="space-y-3 text-gray-400">
              <li>
                <Link href="/games/jackpot" className="hover:text-yellow-400 transition-colors">Live Casino</Link>
              </li>
              <li>
                <Link href="/games/spin-win" className="hover:text-yellow-400 transition-colors">Slot Games</Link>
              </li>
              <li>
                <Link href="/games/barcatt" className="hover:text-yellow-400 transition-colors">Card Games</Link>
              </li>
              <li>
                <Link href="/games/dice-roll" className="hover:text-yellow-400 transition-colors">Dice Games</Link>
              </li>
              <li>
                <Link href="/games/keno" className="hover:text-yellow-400 transition-colors">Lottery</Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-yellow-400">Contact & Support</h4>
            <div className="space-y-3 text-gray-400">
              <div className="flex items-center space-x-3">
                <Phone size={16} className="text-yellow-400" />
                <span>+880 1XXX-XXXXXX</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail size={16} className="text-yellow-400" />
                <span>support@babu88.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <Clock size={16} className="text-yellow-400" />
                <span>24/7 Customer Support</span>
              </div>
            </div>
            <div className="mt-6">
              <h5 className="text-sm font-semibold text-yellow-400 mb-2">Security & Licensing</h5>
              <p className="text-xs text-gray-500">
                Licensed and regulated gaming platform with SSL encryption and secure payment processing.
              </p>
            </div>
          </div>
        </div>

        <hr className="my-8 border-gray-800" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-400 mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} BABU88. All rights reserved.
          </p>
          
          {/* Payment Methods */}
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-400">Secure Payments:</span>
            <div className="flex space-x-2">
              <div className="w-8 h-5 bg-gradient-to-r from-blue-600 to-blue-700 rounded text-xs text-white flex items-center justify-center font-bold">
                VISA
              </div>
              <div className="w-8 h-5 bg-gradient-to-r from-red-600 to-red-700 rounded text-xs text-white flex items-center justify-center font-bold">
                MC
              </div>
              <div className="w-8 h-5 bg-gradient-to-r from-yellow-500 to-orange-500 rounded text-xs text-black flex items-center justify-center font-bold">
                BC
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 pt-6 border-t border-gray-800">
          <p className="text-xs text-gray-500 text-center">
            <strong className="text-yellow-400">Responsible Gaming:</strong> This website is operated by BABU88 Ltd. 
            Gambling can be addictive, please play responsibly. Must be 18+ to participate.
          </p>
        </div>
      </div>
    </footer>
  );
}