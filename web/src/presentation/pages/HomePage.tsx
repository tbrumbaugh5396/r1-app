import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'
import { QRScannerModal } from '../components/modals/QRScannerModal'

export function HomePage() {
	const { login } = useAuth()
	const navigate = useNavigate()
	const [showQR, setShowQR] = useState(false)
	const [role, setRole] = useState<'parent' | 'athlete' | 'coach' | null>(null)
	const logo = '/r1-logo-transparent.png'

	function onContinue() {
		if (!role) return
		const route = role === 'athlete' ? '/athlete' : role === 'parent' ? '/parent-new' : '/coach-new'
		login(role).then(() => navigate(route))
	}

	return (
		<div style={{ width: 'min(84vw, 420px)', margin: '0 auto', boxSizing: 'border-box', display: 'grid', justifyItems: 'center' }}>
			<div style={{ display: 'grid', placeItems: 'center', textAlign: 'center', gap: 12, margin: '8px 0' }}>
				<img src={logo} alt="R1" style={{ width: 'clamp(140px, 28vmin, 220px)', height: 'auto', borderRadius: 0, boxShadow: 'none', WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 72%, transparent 92%)', maskImage: 'radial-gradient(circle at 50% 50%, black 72%, transparent 92%)' }} />
				<div style={{ fontSize: 'clamp(22px, 5.5vmin, 28px)', fontWeight: 800, color: '#b5fdf6' }}>Select User Type</div>
				<div style={{ color: 'white', fontSize: 'clamp(13px, 3.6vmin, 16px)', maxWidth: 'min(84vw, 420px)' }}>As this is the first time you've logged into the app, we need to know which kind of user you are.</div>
			</div>

			<div style={{ display: 'grid', gap: 12, width: 'min(84vw, 360px)', margin: '0 auto', justifyItems: 'stretch' }}>
				<SelectBtn active={role === 'parent'} label="I'm a parent" onClick={() => setRole('parent')} />
				<SelectBtn active={role === 'athlete'} label="I'm the athlete" onClick={() => setRole('athlete')} />
				<SelectBtn active={role === 'coach'} label="I'm a coach" onClick={() => setRole('coach')} />
				<div style={{ display: 'flex', gap: 10, marginTop: 4, justifyContent: 'center' }}>
					<button onClick={onContinue} disabled={!role} style={{ background: '#fbb328', color: '#111827', border: 'none', borderRadius: 999, padding: '12px 16px', cursor: role ? 'pointer' : 'not-allowed', flex: 1, fontWeight: 700 }}>Continue</button>
					<button onClick={() => setShowQR(true)} style={{ background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 999, padding: '12px 16px', cursor: 'pointer' }}>QR Scanner</button>
				</div>
			</div>

			<QRScannerModal open={showQR} onClose={() => setShowQR(false)} onResult={() => setShowQR(false)} />
		</div>
	)
}

function SelectBtn({ label, onClick, active }: { label: string, onClick: () => void, active?: boolean }) {
	return (
		<button onClick={onClick} style={{
			width: '100%',
			background: '#30625e',
			color: 'white',
			border: active ? '2px solid #b5fdf6' : '2px solid transparent',
			borderRadius: 999,
			padding: '12px 16px',
			cursor: 'pointer',
			textAlign: 'center',
			fontWeight: 600
		}}>{label}</button>
	)
}


