import { useState } from 'react'

export function Maximizable({ title, children, renderLarge }: { title: string, children: React.ReactNode, renderLarge?: () => React.ReactNode }) {
	const [open, setOpen] = useState(false)
	return (
		<div style={{ position: 'relative' }}>
			<button onClick={() => setOpen(true)} title="Expand" style={expandBtn()}>⤢</button>
			{children}
			{open && (
				<div style={backdrop()} onClick={() => setOpen(false)}>
					<div style={modal()} onClick={e => e.stopPropagation()}>
						<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
							<div style={{ fontWeight: 700 }}>{title}</div>
							<button onClick={() => setOpen(false)} style={{ border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 8px', background: 'white' }}>Close</button>
						</div>
						<div style={{ maxHeight: '80vh', overflow: 'auto' }}>
							{renderLarge ? renderLarge() : children}
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

function expandBtn() {
	return {
		position: 'absolute',
		right: 8,
		top: 8,
		zIndex: 1,
		border: '1px solid #e2e8f0',
		background: '#ffffff',
		borderRadius: 8,
		padding: '4px 8px',
		cursor: 'pointer'
	} as React.CSSProperties
}

function backdrop() { return { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'grid', placeItems: 'center' } as React.CSSProperties }
function modal() { return { width: '90vw', maxWidth: 1000, background: 'white', borderRadius: 12, padding: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' } as React.CSSProperties }


