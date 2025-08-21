import { Crown } from "lucide-react";

const footerSections = [
  {
    title: "Games",
    links: ["Rocket Crash", "Spin & Win", "Live Blackjack", "Roulette", "Slots"],
  },
  {
    title: "Support",
    links: ["Help Center", "Live Chat", "Contact Us", "Responsible Gaming", "Fair Play"],
  },
  {
    title: "Legal",
    links: ["Terms of Service", "Privacy Policy", "Cookie Policy", "License", "Security"],
  },
];

const socialLinks = [
  { name: "Twitter", icon: "fab fa-twitter" },
  { name: "Telegram", icon: "fab fa-telegram" },
  { name: "Discord", icon: "fab fa-discord" },
];

export default function Footer() {
  return (
    <footer className="bg-casino-navy border-t border-casino-blue/20 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-casino-blue to-casino-gold rounded-lg flex items-center justify-center">
                <Crown className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-casino-blue to-casino-gold bg-clip-text text-transparent">
                BABU88
              </span>
            </div>
            <p className="text-gray-400">
              The ultimate online casino experience with provably fair games, instant payouts, and 24/7 support.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <button
                  key={social.name}
                  className="text-gray-400 hover:text-casino-gold transition-colors"
                >
                  <i className={`${social.icon} text-xl`}></i>
                </button>
              ))}
            </div>
          </div>

          {/* Footer Sections */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-white font-semibold mb-4">{section.title}</h3>
              <div className="space-y-2">
                {section.links.map((link) => (
                  <a
                    key={link}
                    href="#"
                    className="block text-gray-400 hover:text-casino-gold transition-colors"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-casino-blue/20 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-400 text-sm">
            © 2024 BABU88. All rights reserved. Licensed and regulated.
          </div>
          <div className="flex items-center space-x-6 mt-4 md:mt-0">
            <div className="text-gray-400 text-sm">18+ Only</div>
            <div className="text-gray-400 text-sm">|</div>
            <div className="text-gray-400 text-sm">Gamble Responsibly</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
