import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'

export function QRScannerModal({ open, onClose, onResult }: { open: boolean, onClose: () => void, onResult: (text: string) => void }) {
	const videoRef = useRef<HTMLVideoElement | null>(null)
	const canvasRef = useRef<HTMLCanvasElement | null>(null)
	const [err, setErr] = useState<string>('')

	useEffect(() => {
		let stream: MediaStream | null = null
		let raf = 0
		async function start() {
			if (!open) return
			try {
				stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
				if (videoRef.current) {
					videoRef.current.srcObject = stream
					await videoRef.current.play()
					tick()
				}
			} catch (e: any) {
				setErr(e.message)
			}
		}
		function tick() {
			raf = requestAnimationFrame(tick)
			const video = videoRef.current
			const canvas = canvasRef.current
			if (!video || !canvas) return
			const ctx = canvas.getContext('2d')!
			canvas.width = video.videoWidth
			canvas.height = video.videoHeight
			ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
			const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
			const code = jsQR(img.data, img.width, img.height)
			if (code?.data) {
				onResult(code.data)
			}
		}
		start()
		return () => {
			cancelAnimationFrame(raf)
			if (stream) stream.getTracks().forEach(t => t.stop())
		}
	}, [open])

	if (!open) return null
	return (
		<div style={backdrop()} onClick={onClose}>
			<div style={modal()} onClick={e => e.stopPropagation()}>
				<button onClick={onClose} aria-label="Close" style={{ position: 'absolute', right: 12, top: 12, background: 'rgba(0,0,0,0.6)', color: 'white', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 999, padding: '6px 10px', cursor: 'pointer' }}>✕</button>
				<div style={{ fontWeight: 700, marginBottom: 8, color: 'white' }}>Scan QR</div>
				{err && <div style={{ color: '#fecaca' }}>{err}</div>}
				<video ref={videoRef} style={{ width: 'min(70vmin, 420px)', maxHeight: '55vh', height: 'auto', background: '#000', borderRadius: 12, display: 'block', margin: '0 auto' }} />
				<canvas ref={canvasRef} style={{ display: 'none' }} />
			</div>
		</div>
	)
}

function backdrop() { return { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'grid', placeItems: 'center', zIndex: 1000 } as React.CSSProperties }
function modal() { return { position: 'relative', background: 'transparent', borderRadius: 0, padding: 16, width: '100vw', height: '100vh', boxSizing: 'border-box', display: 'grid', placeItems: 'center', alignContent: 'center', rowGap: 8 } as React.CSSProperties }


