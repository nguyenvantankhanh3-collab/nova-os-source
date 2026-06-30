'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const nav = [
  {
    group: 'Chính',
    items: [
      { href: '/', label: 'Today', icon: '⊡' },
      { href: '/projects', label: 'Projects', icon: '◫' },
      { href: '/knowledge', label: 'Knowledge Vault', icon: '◈' },
    ],
  },
  {
    group: 'Factories',
    items: [
      { href: '/book', label: 'Book Factory', icon: '◻' },
      { href: '/content', label: 'Content Factory', icon: '◷' },
      { href: '/affiliate', label: 'Affiliate', icon: '◎' },
    ],
  },
  {
    group: 'Hệ thống',
    items: [
      { href: '/worklog', label: 'Work Log', icon: '◴' },
      { href: '/revenue', label: 'Revenue', icon: '◈' },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside style={{
      width: 220,
      background: 'var(--sidebar-bg)',
      borderRight: '1px solid var(--sidebar-border)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      overflow: 'hidden',
    }}>
      {/* Brand */}
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--sidebar-border)' }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
          NOVA OS
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Tấn Khanh · Personal OS</div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        {nav.map(group => (
          <div key={group.group} style={{ marginBottom: 4 }}>
            <div style={{
              fontSize: 10,
              fontWeight: 600,
              color: 'var(--text-muted)',
              padding: '8px 16px 4px',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
            }}>
              {group.group}
            </div>
            {group.items.map(item => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '7px 16px',
                    fontSize: 13,
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    background: active ? 'rgba(99,102,241,0.12)' : 'transparent',
                    borderRight: active ? '2px solid var(--accent)' : '2px solid transparent',
                    textDecoration: 'none',
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  <span style={{ fontSize: 14 }}>{item.icon}</span>
                  {item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--sidebar-border)',
        fontSize: 11,
        color: 'var(--text-muted)',
      }}>
        <div>v1.0 · Free tier</div>
        <div style={{ marginTop: 2 }}>Supabase · Next.js</div>
      </div>
    </aside>
  )
}
