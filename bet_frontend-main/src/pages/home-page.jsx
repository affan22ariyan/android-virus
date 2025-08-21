import { useState } from 'react';
import Banner from '../components/Banner';
import GameCard from '../components/GameCard';
import CategoryCard from '../components/CategoryCard';
import PromotionCard from '../components/PromotionCard';
import { Link } from '../components/ui/Link';
import { Gamepad2, Trophy, DollarSign, Headphones } from 'lucide-react';
import { games, promotions, categories } from '../constants/data';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('all');
  
  const filteredGames = activeTab === 'all' 
    ? games 
    : games.filter(game => game.category.toLowerCase() === activeTab.toLowerCase());

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      <Banner />

      {/* Main Call to Action */}
      <section className="bg-gradient-to-r from-[#00c6fb] to-[#005bea] py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-6 text-3xl font-bold text-white md:text-4xl">
            Experience the Ultimate Gaming Destination
          </h2>
          <p className="mb-8 text-lg text-gray-200">
            Join now and get a 100% welcome bonus up to ₹10,000 on your first deposit!
          </p>
          <div className="flex flex-col space-y-4 sm:flex-row sm:justify-center sm:space-x-4 sm:space-y-0">
            <Link
              href="/auth"
              className="rounded-md bg-[#00f5d4] px-8 py-3 text-lg font-semibold text-[#0a0e17] transition-colors hover:bg-[#00e5c4]"
            >
              Join Now
            </Link>
            <Link
              href="/games"
              className="rounded-md border border-white bg-transparent px-8 py-3 text-lg font-semibold text-white transition-colors hover:bg-white/10"
            >
              Explore Games
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="mb-8 text-center text-3xl font-bold text-[#00f5d4]">
            Explore Categories
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                title={category.title}
                icon={
                  category.title === "Live Casino" ? <Gamepad2 size={24} className="text-white" /> :
                  category.title === "Sports Betting" ? <Trophy size={24} className="text-white" /> :
                  category.title === "Slot Games" ? <DollarSign size={24} className="text-white" /> :
                  <Headphones size={24} className="text-white" />
                }
                description={category.description}
                link={category.link}
                bgColor={category.bgColor}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="mb-8 text-center text-3xl font-bold text-[#00f5d4]">
            Popular Games
          </h2>
          
          {/* Filter Tabs */}
          <div className="mb-8 flex justify-center space-x-4 overflow-x-auto pb-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`rounded-full px-6 py-2 text-sm font-medium transition-colors ${
                activeTab === 'all'
                  ? 'bg-[#00f5d4] text-[#0a0e17]'
                  : 'bg-[#1a2a4e] text-white hover:bg-[#2a3a5e]'
              }`}
            >
              All Games
            </button>
            <button
              onClick={() => setActiveTab('slots')}
              className={`rounded-full px-6 py-2 text-sm font-medium transition-colors ${
                activeTab === 'slots'
                  ? 'bg-[#00f5d4] text-[#0a0e17]'
                  : 'bg-[#1a2a4e] text-white hover:bg-[#2a3a5e]'
              }`}
            >
              Slots
            </button>
            <button
              onClick={() => setActiveTab('live casino')}
              className={`rounded-full px-6 py-2 text-sm font-medium transition-colors ${
                activeTab === 'live casino'
                  ? 'bg-[#00f5d4] text-[#0a0e17]'
                  : 'bg-[#1a2a4e] text-white hover:bg-[#2a3a5e]'
              }`}
            >
              Live Casino
            </button>
            <button
              onClick={() => setActiveTab('table games')}
              className={`rounded-full px-6 py-2 text-sm font-medium transition-colors ${
                activeTab === 'table games'
                  ? 'bg-[#00f5d4] text-[#0a0e17]'
                  : 'bg-[#1a2a4e] text-white hover:bg-[#2a3a5e]'
              }`}
            >
              Table Games
            </button>
          </div>
          
          {/* Games Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                id={game.id}
                title={game.title}
                image={game.image}
                category={game.category}
                provider={game.provider}
                link={game.link}
                isNew={game.isNew}
                isHot={game.isHot}
              />
            ))}
          </div>
          
          {/* View More Button */}
          <div className="mt-8 text-center">
            <Link
              href="/games"
              className="inline-block rounded-md border border-[#00f5d4] bg-transparent px-6 py-3 text-sm font-medium text-[#00f5d4] transition-colors hover:bg-[#00f5d4] hover:text-[#0a0e17]"
            >
              View All Games
            </Link>
          </div>
        </div>
      </section>

      {/* Promotions Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="mb-8 text-center text-3xl font-bold text-[#00f5d4]">
            Latest Promotions
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {promotions.map((promo) => (
              <PromotionCard
                key={promo.id}
                title={promo.title}
                description={promo.description}
                image={promo.image}
                expiryDate={promo.expiryDate}
                link={promo.link}
              />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/promotions"
              className="inline-block rounded-md border border-[#00f5d4] bg-transparent px-6 py-3 text-sm font-medium text-[#00f5d4] transition-colors hover:bg-[#00f5d4] hover:text-[#0a0e17]"
            >
              View All Promotions
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gradient-to-b from-[#005bea] to-[#0a0e17] py-12">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-[#00f5d4]">
            Why Choose BABU88
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#00f5d4] text-[#0a0e17]">
                <DollarSign size={32} />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-white">Fast Payouts</h3>
              <p className="text-gray-300">
                Withdraw your winnings quickly with our fast and secure payment methods.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#00f5d4] text-[#0a0e17]">
                <Gamepad2 size={32} />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-white">1000+ Games</h3>
              <p className="text-gray-300">
                Enjoy a wide variety of games from top providers around the world.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#00f5d4] text-[#0a0e17]">
                <Trophy size={32} />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-white">Exciting Bonuses</h3>
              <p className="text-gray-300">
                Take advantage of our generous bonuses and promotions.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#00f5d4] text-[#0a0e17]">
                <Headphones size={32} />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-white">24/7 Support</h3>
              <p className="text-gray-300">
                Our customer support team is available 24/7 to assist you.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}