import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'

const navigation = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Services', href: '/services' },
  { name: 'Traces', href: '/traces' },
  { name: 'Graph', href: '/graph' },
  { name: 'Schemas', href: '/schemas' },
  { name: 'Mapping', href: '/mapping' },
  { name: 'Anomalies', href: '/anomalies' },
  { name: 'AI Assistant', href: '/ai' },
  { name: 'Settings', href: '/settings' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-64 flex-col bg-dark-800 border-r border-dark-700">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-dark-700">
        <h1 className="text-xl font-bold text-white">APIronAI</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-4">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={clsx(
                    'flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-dark-300 hover:bg-dark-700 hover:text-white'
                  )}
                >
                  {item.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-dark-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-medium">
            U
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-white">User</p>
            <p className="text-xs text-dark-400">Admin</p>
          </div>
        </div>
      </div>
    </div>
  )
}
