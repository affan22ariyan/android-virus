import { Link } from './ui/Link';

export default function CategoryCard({
  title,
  icon,
  description,
  link,
  bgColor,
}) {
  return (
    <Link 
      href={link}
      className={`block overflow-hidden rounded-lg ${bgColor} shadow-lg transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl`}
    >
      <div className="p-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
          {icon}
        </div>
        <h3 className="mb-2 text-xl font-bold text-white">{title}</h3>
        <p className="mb-4 text-sm text-gray-200">{description}</p>
        <div className="flex items-center text-white">
          <span className="text-sm font-medium">Explore</span>
          <svg
            className="ml-2 h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </div>
      </div>
    </Link>
  );
}