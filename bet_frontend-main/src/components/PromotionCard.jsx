import { Link } from './ui/Link';
import { Clock } from 'lucide-react';

export default function PromotionCard({
  title,
  description,
  image,
  expiryDate,
  link,
}) {
  return (
    <div className="overflow-hidden rounded-lg bg-gradient-to-br from-blue-800 to-blue-900 shadow-lg transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-48">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 via-transparent to-transparent"></div>
      </div>
      
      <div className="p-6">
        <h3 className="mb-2 text-xl font-bold text-white">{title}</h3>
        
        {expiryDate && (
          <div className="mb-3 flex items-center text-yellow-400">
            <Clock className="mr-2 h-4 w-4" />
            <span className="text-sm">Expires: {expiryDate}</span>
          </div>
        )}
        
        <p className="mb-4 text-sm text-gray-300">{description}</p>
        
        <Link
          href={link}
          className="inline-block rounded-md bg-yellow-400 px-4 py-2 text-sm font-medium text-blue-900 transition-colors hover:bg-yellow-500"
        >
          Claim Now
        </Link>
      </div>
    </div>
  );
}