import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AppRoutes } from './routes'
import { TopBar } from './presentation/components/TopBar'
import { Sidebar } from './presentation/components/Sidebar'

export function App() {
	const [sidebarOpen, setSidebarOpen] = useState(false)
	const location = useLocation()
	const isHome = location.pathname === '/'
	
	if (isHome) {
		return (
			<div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' }}>
				<main style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #001f0c 0%, #2caf9f 100%)', display: 'grid', placeItems: 'center' }}>
					<div style={{ width: '100%', maxWidth: 1200, margin: '0 auto', padding: 0 }}>
						<AppRoutes />
					</div>
				</main>
			</div>
		)
	}

	return (
		<div style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' }}>
			<TopBar onToggleSidebar={() => setSidebarOpen(o => !o)} />
			<div style={{ display: 'flex' }}>
				{sidebarOpen && <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />}
				<main style={{ flex: 1 }}>
					<div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px' }}>
						<AppRoutes />
					</div>
				</main>
			</div>
		</div>
	)
}


