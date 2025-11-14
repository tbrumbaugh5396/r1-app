import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'
import { QRModal } from './modals/QRModal'
import { QRScannerModal } from './modals/QRScannerModal'
import { CameraModal } from './modals/CameraModal'
import { VoiceModal } from './modals/VoiceModal'
import { MessagingModal } from './modals/MessagingModal'

export function Sidebar({ open, onClose }: { open: boolean, onClose?: () => void }) {
	const { logout, user } = useAuth()
	const navigate = useNavigate()
	const [qrOpen, setQrOpen] = useState(false)
	const [qrScanOpen, setQrScanOpen] = useState(false)
	const [cameraOpen, setCameraOpen] = useState(false)
	const [voiceOpen, setVoiceOpen] = useState(false)
	const [msgOpen, setMsgOpen] = useState(false)
	return (
		<aside style={{
			position: 'fixed',
			inset: 0,
			zIndex: 50,
			background: '#000000',
			color: '#ffffff',
			borderRight: '1px solid rgba(255,255,255,0.08)',
			minHeight: '100vh',
			overflowY: 'auto'
		}}>
			<div style={{ padding: 12, width: 'min(92vw, 420px)', margin: '24px auto' }}>
				<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
					<div style={{ fontWeight: 700, color: '#ffffff' }}>R1</div>
					<button onClick={onClose} title="Close" style={{ border: '1px solid rgba(255,255,255,0.3)', background: 'transparent', color: '#ffffff', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>✕</button>
				</div>
				<nav style={{ display: 'grid', gap: 8 }}>
					<SideLink to="/" label="Home" icon="🏠" open={open} onNavigate={onClose} />
					<SideLink to="/parent" label="Parent Experimental" icon="👨‍👩‍👧" open={open} onNavigate={onClose} />
					<SideLink to="/coach" label="Coach Experimental" icon="🎓" open={open} onNavigate={onClose} />
					<SideLink to="/athlete/a1" label="Athlete Experimental" icon="🏃" open={open} onNavigate={onClose} />
					<SideLink to="/athlete" label="Athlete" icon="🥇" open={open} onNavigate={onClose} />
					<SideLink to="/parent-new" label="Parent" icon="🧑‍🤝‍🧑" open={open} onNavigate={onClose} />
					<SideLink to="/coach-new" label="Coach" icon="🏈" open={open} onNavigate={onClose} />
					<SideLink to="/athlete/a1" label="Overall" icon="📊" open={open} onNavigate={onClose} />
					<SideLink to="/measurements" label="Measurements" icon="💪" open={open} onNavigate={onClose} />
					<SideLink to="/nutrition" label="Nutrition" icon="🥗" open={open} onNavigate={onClose} />
					<SideLink to="/water" label="Water Usage" icon="💧" open={open} onNavigate={onClose} />
					<SideLink to="/sleep" label="Sleep" icon="😴" open={open} onNavigate={onClose} />
					<SideLink to="/energy" label="Energy" icon="⚡" open={open} onNavigate={onClose} />
					<SideLink to="/body-readiness" label="Body" icon="🏋️" open={open} onNavigate={onClose} />
					<SideLink to="/mind-readiness" label="Mind" icon="🧠" open={open} onNavigate={onClose} />
				</nav>
				<div style={{ marginTop: 16, fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{open ? 'Actions' : '⚡'}</div>
				<div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
					<ActionPill label="QR" icon="📱" open={open} onClick={() => { window.dispatchEvent(new CustomEvent('open-qr')); onClose && onClose() }} />
					<ActionPill label="Scanner" icon="🔎" open={open} onClick={() => { window.dispatchEvent(new CustomEvent('open-qr-scan')); onClose && onClose() }} />
					<ActionPill label="Camera" icon="📷" open={open} onClick={() => { window.dispatchEvent(new CustomEvent('open-camera')); onClose && onClose() }} />
					<ActionPill label="Mic" icon="🎤" open={open} onClick={() => { window.dispatchEvent(new CustomEvent('open-voice')); onClose && onClose() }} />
					<ActionPill label="Message" icon="💬" open={open} onClick={() => { window.dispatchEvent(new CustomEvent('open-message')); onClose && onClose() }} />
					<ActionPill label="Profile" icon="👤" open={open} onClick={() => { navigate('/profile'); onClose && onClose() }} />
					<ActionPill label="Logout" icon="↩" open={open} onClick={async () => { await logout(); navigate('/'); onClose && onClose() }} />
				</div>
			</div>
			{/* Modals hoisted to TopBar/App via events */}
		</aside>
	)
}

function SideLink({ to, label, icon, open, onNavigate }: { to: string, label: string, icon: string, open: boolean, onNavigate?: () => void }) {
	return (
		<Link to={to} onClick={onNavigate} style={{
			display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
			padding: '8px 10px',
			borderRadius: 10,
			textDecoration: 'none',
			color: '#ffffff',
			background: 'rgba(255,255,255,0.06)',
			border: '1px solid rgba(255,255,255,0.18)',
			textAlign: 'center'
		}}>
			<span>{icon}</span>
			{open && <span>{label}</span>}
		</Link>
	)
}

function ActionPill({ label, icon, open, onClick }: { label: string, icon: string, open: boolean, onClick?: () => void }) {
	return (
		<button onClick={onClick} style={{
			display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
			padding: '8px 10px', width: '100%', textAlign: 'center',
			borderRadius: 999,
			background: 'rgba(255,255,255,0.06)',
			color: '#ffffff',
			border: '1px solid rgba(255,255,255,0.22)',
			cursor: 'pointer'
		}}>
			<span>{icon}</span>
			{open && <span>{label}</span>}
		</button>
	)
}


