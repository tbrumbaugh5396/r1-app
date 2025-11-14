import { useEffect, useMemo, useState } from 'react'
import { messagingService, type Message } from '@r1/core'

const RECIPIENTS = [
	{ id: 'coach:c1', label: 'Coach' },
	{ id: 'parent:u3', label: 'Parent' },
	{ id: 'team:t1', label: 'Team' },
	{ id: 'athlete:a1', label: 'Athlete' },
]

export function MessagingModal({ open, onClose, athleteId = 'a1' }: { open: boolean, onClose: () => void, athleteId?: string }) {
	const [messages, setMessages] = useState<Message[]>([])
	const [text, setText] = useState('')
	const [to, setTo] = useState<string>(RECIPIENTS[0].id)
	const [filter, setFilter] = useState<string>('all')

	useEffect(() => {
		if (!open) return
		messagingService.list(athleteId).then(setMessages)
	}, [open, athleteId])

	const filtered = useMemo(() => {
		if (filter === 'all') return messages
		return messages.filter(m => m.to === filter || m.from === filter)
	}, [messages, filter])

	async function send() {
		if (!text.trim()) return
		const msg = await messagingService.send(`parent:u3`, to, text.trim())
		setMessages(prev => [...prev, msg])
		setText('')
	}

	if (!open) return null
	return (
		<div style={backdrop()} onClick={onClose}>
			<div style={modal()} onClick={e => e.stopPropagation()}>
				<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
					<div style={{ fontWeight: 700 }}>Messages</div>
					<select value={filter} onChange={e => setFilter(e.target.value)}>
						<option value="all">All</option>
						{RECIPIENTS.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
					</select>
				</div>
				<div style={{ height: 'min(60vh, 520px)', overflow: 'auto', border: '1px solid #e2e8f0', borderRadius: 8, padding: 8, background: '#f8fafc' }}>
					{filtered.map(m => (
						<div key={m.id} style={{ marginBottom: 6 }}>
							<div style={{ fontSize: 12, color: '#64748b' }}>{new Date(m.timestamp).toLocaleString()} — <em>{m.from}</em> → <em>{m.to}</em></div>
							<div>{m.text}</div>
						</div>
					))}
				</div>
				<div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
					<select value={to} onChange={e => setTo(e.target.value)}>
						{RECIPIENTS.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
					</select>
					<input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message" style={{ flex: 1, padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: 8 }} />
					<button onClick={send} style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: 8, padding: '8px 12px' }}>Send</button>
				</div>
			</div>
		</div>
	)
}

function backdrop() { return { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'grid', placeItems: 'center', zIndex: 1000 } as React.CSSProperties }
function modal() { return { background: 'white', borderRadius: 12, padding: 16, width: 'min(92vw, 520px)', height: 'min(92vh, 640px)', display: 'grid', alignContent: 'start' } as React.CSSProperties }


