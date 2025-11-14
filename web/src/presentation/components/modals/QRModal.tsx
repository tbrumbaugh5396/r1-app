import { useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import QRCode from 'qrcode'

export function QRModal({ open, onClose, data }: { open: boolean, onClose: () => void, data: string }) {
	const { user } = useAuth()
	const canvasRef = useRef<HTMLCanvasElement | null>(null)
	useEffect(() => {
		function render() {
			if (!canvasRef.current) return
			// Scale QR to screen using vmin for small devices
			const shortest = Math.min(window.innerWidth, window.innerHeight)
			const size = Math.max(100, Math.min(Math.floor(shortest * 0.45), 320))
			canvasRef.current.width = size
			canvasRef.current.height = size
			QRCode.toCanvas(canvasRef.current, data, { width: size }, (err) => {
				if (err) console.error(err)
			})
		}
		if (open) {
			render()
			window.addEventListener('resize', render)
			return () => window.removeEventListener('resize', render)
		}
	}, [open, data])

	if (!open) return null
	const athleteId = user?.athleteId || user?.id || '—'
	const athleteName = user?.name || 'Athlete'

	return (
		<div style={backdrop()} onClick={onClose}>
			<div style={modal()} onClick={e => e.stopPropagation()}>
				<button onClick={onClose} aria-label="Close" style={{ position: 'absolute', right: 12, top: 12, background: 'rgba(0,0,0,0.6)', color: 'white', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 999, padding: '6px 10px', cursor: 'pointer' }}>✕</button>
				<div style={{ fontWeight: 800, fontSize: 18, color: '#0f172a', marginBottom: 6, textAlign: 'center' }}>Link to Parent Account</div>
				<div style={{ color: '#0f172a', textAlign: 'center', maxWidth: '90vw', margin: '0 auto' }}>
					Create a link between your account and your parent's by having them scan this QR code using the R1 app on their device
				</div>
				<div style={{ display: 'grid', placeItems: 'center', margin: '8px 0' }}>
					<div style={{ background: 'white', padding: 8, borderRadius: 12 }}>
						<canvas ref={canvasRef} />
					</div>
				</div>
				<div style={{ display: 'grid', gap: 4, color: '#0f172a', textAlign: 'center' }}>
					<div style={{ opacity: 0.9 }}>Athlete ID</div>
					<div style={{ fontWeight: 700 }}>{athleteId}</div>
					<div style={{ fontWeight: 600 }}>{athleteName}</div>
				</div>
				<div style={{ display: 'grid', placeItems: 'center', marginTop: 16 }}>
					<button onClick={onClose} style={{ background: '#fbb328', color: '#111827', border: 'none', borderRadius: 999, padding: '12px 16px', cursor: 'pointer', fontWeight: 700, width: 'min(90vw, 420px)' }}>Done</button>
				</div>
			</div>
		</div>
	)
}

function backdrop() { return { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'grid', placeItems: 'center', zIndex: 1000 } as React.CSSProperties }
function modal() { return { position: 'relative', background: '#b5fdf6', borderRadius: 16, padding: 16, width: '100vw', height: '100vh', boxSizing: 'border-box', display: 'grid', placeItems: 'center', alignContent: 'center', rowGap: 8 } as React.CSSProperties }


