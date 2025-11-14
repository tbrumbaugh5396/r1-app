import { useEffect, useRef, useState } from 'react'

export function CameraModal({ open, onClose }: { open: boolean, onClose: () => void }) {
	const videoRef = useRef<HTMLVideoElement | null>(null)
	const canvasRef = useRef<HTMLCanvasElement | null>(null)
	const [photo, setPhoto] = useState<string | null>(null)

	useEffect(() => {
		let stream: MediaStream | null = null
		async function start() {
			if (!open) return
			stream = await navigator.mediaDevices.getUserMedia({ video: true })
			if (videoRef.current) {
				videoRef.current.srcObject = stream
				await videoRef.current.play()
			}
		}
		start()
		return () => { if (stream) stream.getTracks().forEach(t => t.stop()) }
	}, [open])

	function capture() {
		const video = videoRef.current, canvas = canvasRef.current
		if (!video || !canvas) return
		const ctx = canvas.getContext('2d')!
		canvas.width = video.videoWidth
		canvas.height = video.videoHeight
		ctx.drawImage(video, 0, 0)
		setPhoto(canvas.toDataURL('image/png'))
	}

	if (!open) return null
	return (
		<div style={backdrop()} onClick={onClose}>
			<div style={modal()} onClick={e => e.stopPropagation()}>
				<button onClick={onClose} aria-label="Close" style={{ position: 'absolute', right: 12, top: 12, background: 'rgba(0,0,0,0.6)', color: 'white', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 999, padding: '6px 10px', cursor: 'pointer' }}>✕</button>
				<div style={{ fontWeight: 700, marginBottom: 8, color: 'white' }}>Camera</div>
				{!photo ? (
					<>
						<video ref={videoRef} style={{ width: 'min(70vmin, 420px)', maxHeight: '55vh', height: 'auto', background: '#000', borderRadius: 12, display: 'block', margin: '0 auto' }} />
						<div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
							<button onClick={capture} style={btn()}>Capture</button>
						</div>
					</>
				) : (
					<>
						<img src={photo} style={{ maxWidth: 'min(70vmin, 420px)', maxHeight: '55vh', height: 'auto', borderRadius: 12, display: 'block', margin: '0 auto' }} />
						<div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
							<button onClick={() => setPhoto(null)} style={btn()}>Retake</button>
							<button onClick={onClose} style={btn()}>Done</button>
						</div>
					</>
				)}
				<canvas ref={canvasRef} style={{ display: 'none' }} />
			</div>
		</div>
	)
}

function backdrop() { return { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'grid', placeItems: 'center', zIndex: 1000 } as React.CSSProperties }
function modal() { return { position: 'relative', background: 'transparent', borderRadius: 0, padding: 16, width: '100vw', height: '100vh', boxSizing: 'border-box', display: 'grid', placeItems: 'center', alignContent: 'center', rowGap: 8 } as React.CSSProperties }
function btn() { return { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties }


