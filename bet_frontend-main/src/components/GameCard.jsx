import { Play } from 'lucide-react';

export default function GameCard({
  title,
  image,
  category,
  provider,
  link,
  isNew = false,
  isHot = false,
}) {
  return (
    <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-700 hover:border-yellow-500/30 transition-all group hover:transform hover:scale-105 shadow-lg">
      {/* Game Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 to-transparent"></div>
        
        {/* Play Button Overlay (visible on hover) */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <a
            href={link}
            target={link.startsWith('http') ? '_blank' : '_self'}
            rel={link.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="bg-yellow-500 text-black px-6 py-2 rounded-lg font-semibold hover:bg-yellow-400 transition-colors flex items-center space-x-2"
          >
            <Play size={16} fill="currentColor" />
            <span>Play Now</span>
          </a>
        </div>
        
        {/* Tags */}
        <div className="absolute top-3 left-3 flex space-x-2">
          {isNew && (
            <span className="bg-gradient-to-r from-green-500 to-green-600 text-white px-2 py-1 text-xs font-bold rounded-lg shadow-lg">
              NEW
            </span>
          )}
          {isHot && (
            <span className="bg-gradient-to-r from-red-500 to-red-600 text-white px-2 py-1 text-xs font-bold rounded-lg shadow-lg">
              HOT
            </span>
          )}
        </div>

        {/* Category Badge */}
        <div className="absolute top-3 right-3">
          <span className="bg-gray-800/80 backdrop-blur-sm text-yellow-400 px-2 py-1 text-xs font-medium rounded-lg">
            {category}
          </span>
        </div>
      </div>
      
      {/* Game Info */}
      <div className="p-4">
        <div className="mb-3">
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-yellow-400 transition-colors">{title}</h3>
          <p className="text-gray-400 text-sm">{provider}</p>
        </div>
        
        <a
          href={link}
          target={link.startsWith('http') ? '_blank' : '_self'}
          rel={link.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="block w-full py-3 text-center bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold rounded-xl hover:from-yellow-400 hover:to-orange-400 transition-all transform hover:scale-105 shadow-lg"
        >
          Play Now
        </a>
      </div>
    </div>
  );
}