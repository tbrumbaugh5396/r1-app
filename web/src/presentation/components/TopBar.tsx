import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { profileService } from '@r1/core'
import { QRModal } from './modals/QRModal'
import { QRScannerModal } from './modals/QRScannerModal'
import { CameraModal } from './modals/CameraModal'
import { VoiceModal } from './modals/VoiceModal'
import { MessagingModal } from './modals/MessagingModal'

export function TopBar({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
	const { user } = useAuth()
	const [displayName, setDisplayName] = useState<string>('R1')
	const [qrOpen, setQrOpen] = useState(false)
	const [qrScanOpen, setQrScanOpen] = useState(false)
	const [cameraOpen, setCameraOpen] = useState(false)
	const [voiceOpen, setVoiceOpen] = useState(false)
	const [msgOpen, setMsgOpen] = useState(false)

	useEffect(() => {
		const name = (user as any)?.username
		if (name && String(name).trim().length > 0) {
			setDisplayName(name)
		} else {
			const athleteId = (user as any)?.athleteId || (user as any)?.id || 'a1'
			profileService.getProfile(athleteId).then(p => {
				if (p?.username && p.username.trim().length > 0) setDisplayName(p.username)
			}).catch(() => {})
		}
		const openQr = () => setQrOpen(true)
		const openScan = () => setQrScanOpen(true)
		const openCam = () => setCameraOpen(true)
		const openVoice = () => setVoiceOpen(true)
		const openMsg = () => setMsgOpen(true)
		window.addEventListener('open-qr', openQr as EventListener)
		window.addEventListener('open-qr-scan', openScan as EventListener)
		window.addEventListener('open-camera', openCam as EventListener)
		window.addEventListener('open-voice', openVoice as EventListener)
		window.addEventListener('open-message', openMsg as EventListener)
		return () => {
			window.removeEventListener('open-qr', openQr as EventListener)
			window.removeEventListener('open-qr-scan', openScan as EventListener)
			window.removeEventListener('open-camera', openCam as EventListener)
			window.removeEventListener('open-voice', openVoice as EventListener)
			window.removeEventListener('open-message', openMsg as EventListener)
		}
	}, [])
	return (
		<div style={{
			background: '#000000',
			borderBottom: '1px solid rgba(255,255,255,0.08)',
			position: 'sticky',
			top: 0,
			zIndex: 10,
			color: 'white'
		}}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 16, maxWidth: 1000, margin: '0 auto', padding: '10px 16px' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'white', fontWeight: 800 }}>
					<span style={{ fontSize: 16 }}>{displayName}</span>
				</div>
				<div style={{ marginLeft: 'auto' }}>
					<button onClick={onToggleSidebar} style={pill()} title="Menu">☰</button>
				</div>
			</div>
			{/* Global Modals */}
			<QRModal open={qrOpen} onClose={() => setQrOpen(false)} data={`r1-signup:guest`} />
			<QRScannerModal open={qrScanOpen} onClose={() => setQrScanOpen(false)} onResult={() => setQrScanOpen(false)} />
			<CameraModal open={cameraOpen} onClose={() => setCameraOpen(false)} />
			<VoiceModal open={voiceOpen} onClose={() => setVoiceOpen(false)} />
			<MessagingModal open={msgOpen} onClose={() => setMsgOpen(false)} athleteId={'a1'} />
		</div>
	)
}

function pill() {
	return {
		background: '#000000',
		color: 'white',
		border: '1px solid rgba(255,255,255,0.4)',
		borderRadius: 999,
		padding: '8px 12px',
		cursor: 'pointer'
	} as React.CSSProperties
}


