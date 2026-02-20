// src/components/Menu.tsx
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { NavLink } from '@/types/navigation';

type Role = 'Manager' | 'FSA';

const MANAGER_LINKS: NavLink[] = [
  { 
    label: 'Command Center', 
    href: '/',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
    )
  },
  { 
    label: 'Resource Pool', 
    href: '/resource-pool',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
    )
  },
];

const FSA_LINKS: NavLink[] = [
  { 
    label: 'My ERs', 
    href: '/my-ers',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
    )
  },
];

export const Menu = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('Manager');

  const navLinks = role === 'Manager' ? MANAGER_LINKS : FSA_LINKS;

  const toggleRole = () => {
    const newRole = role === 'Manager' ? 'FSA' : 'Manager';
    setRole(newRole);
    const newLinks = newRole === 'Manager' ? MANAGER_LINKS : FSA_LINKS;
    if (newLinks.length > 0) {
      navigate(newLinks[0].href);
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-2 text-blue-600">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white">
            <span className="font-bold">I</span>
          </div>
          <span className="text-xl font-bold text-gray-800 tracking-tight">Ikigai</span>
        </div>
        <div className="mt-1 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
          {role} View v2.0
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">
          Workspaces
        </div>
        <ul className="space-y-1">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.href;
            return (
              <li key={link.href}>
                <Link 
                  to={link.href} 
                  className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span className={isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}>
                    {link.icon}
                  </span>
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-100 bg-gray-50/50">
        <button 
          onClick={toggleRole}
          className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200 transition-all text-left"
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold ${
            role === 'Manager' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
          }`}>
            {role === 'Manager' ? 'MG' : 'FS'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-800 leading-tight truncate">
              {role === 'Manager' ? 'Manager' : 'FSA User'}
            </p>
            <p className="text-[10px] text-gray-500 font-medium truncate">
              {role === 'Manager' ? 'Engineering Lead' : 'Field Solutions Architect'}
            </p>
          </div>
          <div className="text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
          </div>
        </button>
      </div>
    </aside>
  );
};
