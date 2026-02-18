// src/components/Menu.tsx
import { Link } from 'react-router-dom';
import { NavLink } from '@/types/navigation';

const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const Menu = () => {
  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-200 bg-white sticky top-0 z-50">
      <div className="text-2xl font-bold text-blue-600">Ikigai</div>
      <ul className="flex space-x-8 font-medium">
        {NAV_LINKS.map((link) => (
          <li key={link.href}>
            <Link 
              to={link.href} 
              className="text-gray-600 hover:text-blue-600 transition-colors"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
