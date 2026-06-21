import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/', icon: '🏠', label: '首页' },
  { path: '/meditation', icon: '🧘', label: '冥想' },
  { path: '/breathing', icon: '🌬️', label: '呼吸' },
  { path: '/quote', icon: '💬', label: '语录' },
  { path: '/profile', icon: '👤', label: '我的' },
];

export function Navigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-2 safe-area-inset-bottom z-50">
      <div className="max-w-md mx-auto flex justify-around items-center">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center py-2 px-4 rounded-lg transition-colors ${
                isActive ? 'text-primary' : 'text-textSecondary'
              }`
            }
          >
            <span className="text-2xl mb-1">{item.icon}</span>
            <span className="text-xs font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
