import { useEffect, useRef, useState } from 'react'

export function VoiceModal({ open, onClose }: { open: boolean, onClose: () => void }) {
	const [recorder, setRecorder] = useState<MediaRecorder | null>(null)
	const [chunks, setChunks] = useState<BlobPart[]>([])
	const [audioUrl, setAudioUrl] = useState<string | null>(null)

	useEffect(() => {
		let media: MediaStream | null = null
		async function start() {
			if (!open) return
			media = await navigator.mediaDevices.getUserMedia({ audio: true })
			const r = new MediaRecorder(media)
			r.ondataavailable = e => setChunks(prev => [...prev, e.data])
			r.onstop = () => {
				const blob = new Blob(chunks, { type: 'audio/webm' })
				setAudioUrl(URL.createObjectURL(blob))
				setChunks([])
			}
			setRecorder(r)
		}
		start()
		return () => { if (media) media.getTracks().forEach(t => t.stop()) }
	}, [open])

	if (!open) return null
	return (
		<div style={backdrop()} onClick={onClose}>
			<div style={modal()} onClick={e => e.stopPropagation()}>
				<button onClick={onClose} aria-label="Close" style={{ position: 'absolute', right: 12, top: 12, background: 'rgba(0,0,0,0.6)', color: 'white', border: '1px solid rgba(255,255,255,0.6)', borderRadius: 999, padding: '6px 10px', cursor: 'pointer' }}>✕</button>
				<div style={{ fontWeight: 700, marginBottom: 8, color: 'white' }}>Voice Note</div>
				<div style={{ display: 'flex', gap: 8 }}>
					<button onClick={() => recorder?.start()} disabled={!recorder} style={btn()}>Record</button>
					<button onClick={() => recorder?.stop()} disabled={!recorder} style={btn()}>Stop</button>
				</div>
				{audioUrl && (
					<div style={{ marginTop: 8, width: 'min(70vmin, 420px)', display: 'block', marginLeft: 'auto', marginRight: 'auto' }}>
						<audio controls src={audioUrl} style={{ width: '100%' }} />
					</div>
				)}
			</div>
		</div>
	)
}

function backdrop() { return { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'grid', placeItems: 'center', zIndex: 1000 } as React.CSSProperties }
function modal() { return { position: 'relative', background: 'transparent', borderRadius: 0, padding: 16, width: '100vw', height: '100vh', boxSizing: 'border-box', display: 'grid', placeItems: 'center', alignContent: 'center', rowGap: 8 } as React.CSSProperties }
function btn() { return { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties }


