import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { athleteService } from '@r1/core'

export function AthleteOverviewPage({ athleteId }: { athleteId?: string }) {
	const navigate = useNavigate()
	const params = useParams()
	const id = athleteId || params.id || 'a1'
	const today = useMemo(() => new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }), [])
	// simple demo score/state; could be computed from existing pages/services
	const [score, setScore] = useState(87)
	const status = score >= 85 ? 'READY' : score >= 70 ? 'GROW' : 'REBUILD'
	const gradient = 'linear-gradient(180deg, #005951 0%, #55b1a4 100%)'
	// per-card demo percents
	const [mindPct, setMindPct] = useState(42)
	const [bodyPct, setBodyPct] = useState(27)
	const [energyPct, setEnergyPct] = useState(18)
	function refreshFromStorage() {
		let m = mindPct, b = bodyPct, e = energyPct
		try {
			const ms = localStorage.getItem(`r1-mind-score-${id}`)
			const bs = localStorage.getItem(`r1-body-score-${id}`)
			const es = localStorage.getItem(`r1-energy-score-${id}`)
			if (ms) m = Math.max(0, Math.min(100, Number(ms)))
			if (bs) b = Math.max(0, Math.min(100, Number(bs)))
			if (es) e = Math.max(0, Math.min(100, Number(es)))
		} catch {}
		setMindPct(m); setBodyPct(b); setEnergyPct(e)
		setScore(Math.round((m + b + e) / 3))
	}
	useEffect(() => {
		athleteService.get(String(id)).then(a => {
			const m = a.scores.mind, b = a.scores.body, e = a.scores.energy
			setMindPct(m); setBodyPct(b); setEnergyPct(e)
			setScore(Math.round((m + b + e) / 3))
			refreshFromStorage()
		}).catch(() => { refreshFromStorage() })
		const onFocus = () => refreshFromStorage()
		const onStorage = (ev: StorageEvent) => {
			if (!ev.key) return
			if (ev.key.includes(`r1-mind-score-${id}`) || ev.key.includes(`r1-body-score-${id}`) || ev.key.includes(`r1-energy-score-${id}`)) {
				refreshFromStorage()
			}
		}
		window.addEventListener('focus', onFocus)
		window.addEventListener('storage', onStorage)
		return () => {
			window.removeEventListener('focus', onFocus)
			window.removeEventListener('storage', onStorage)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id])
	function statusFor(p: number): { label: 'REBUILD' | 'GROW' | 'FLOW', icon: string, tile: string } {
		if (p >= 85) return { label: 'FLOW', icon: '/ready-icons/flow.png', tile: 'linear-gradient(180deg, #8fd5e7, #3eb9d6)' }
		if (p >= 70) return { label: 'GROW', icon: '/ready-icons/grow.png', tile: 'linear-gradient(180deg, #b7e7c7, #49c766)' }
		return { label: 'REBUILD', icon: '/ready-icons/rebuild.png', tile: 'linear-gradient(180deg, #f0c99e, #c97a2a)' }
	}

	return (
		<div style={{ minHeight: '100vh', background: gradient }}>
			{/* Header row */}
			<div style={{ maxWidth: 900, margin: '0 auto', padding: '16px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'white' }}>
				<div style={{ fontWeight: 900, fontSize: 'clamp(22px, 7vw, 36px)' }}>{new Date().toLocaleDateString(undefined, { weekday: 'long' })}</div>
				<button onClick={() => { /* check in action */ }} style={pill('#fbb328')}>CHECK IN →</button>
			</div>

			<div style={{ maxWidth: 900, margin: '0 auto', padding: 8 }}>
				{/* Banner card */}
				<div style={{ background: '#ffffff', borderRadius: 22, overflow: 'hidden', boxShadow: '0 12px 28px rgba(0,0,0,0.18)', marginBottom: 16, border: '2px solid #e2e8f0' }}>
					<div style={{ background: 'linear-gradient(180deg, #2c9e94, #4ec9bc)', color: 'white', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
						<div />
						<div style={{ fontSize: 'clamp(18px, 6vw, 32px)', fontWeight: 900 }}>{score}%</div>
					</div>
					<div style={{ padding: 16, display: 'grid', gap: 8 }}>
						<div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12, alignItems: 'center' }}>
							<img src="/r1-logo-transparent.png" alt="R1" style={{ width: 64, height: 64, objectFit: 'contain' }} />
							<div>
								<div style={{ color: '#0f766e', fontWeight: 900, fontSize: 'clamp(20px, 6vw, 34px)' }}>Today you are READY</div>
							</div>
						</div>
						<div style={{ color: '#6b7280', fontSize: 'clamp(12px, 3.5vw, 16px)' }}>Congratulatory message text shown here.</div>
					</div>
				</div>

				{/* Section cards */}
				<div style={{ display: 'grid', gap: 14 }}>
					<SectionCard
						title="Mind"
						percent={mindPct}
						description="If you’re feeling a little tempo incididunt labore today, try to focus on yesterday’s lorem ipsum."
						statusIcon={statusFor(mindPct).icon}
						statusText={statusFor(mindPct).label}
						image="/ready-icons/mind.png"
						onClick={() => navigate(`/mind-readiness?id=${id}&mind=${mindPct}`)}
						tileBg={statusFor(mindPct).tile}
					/>
					<SectionCard
						title="Body"
						percent={bodyPct}
						description="There’s a new strength challenge for you today. You’ll need to voluptate cillum before you start."
						statusIcon={statusFor(bodyPct).icon}
						statusText={statusFor(bodyPct).label}
						image="/ready-icons/body.png"
						onClick={() => navigate(`/body-readiness?id=${id}&body=${bodyPct}`)}
						tileBg={statusFor(bodyPct).tile}
					/>
					<SectionCard
						title="Energy"
						percent={energyPct}
						description="You were feeling alert and energized yesterday"
						statusIcon={statusFor(energyPct).icon}
						statusText={statusFor(energyPct).label}
						image="/ready-icons/energy.png"
						onClick={() => navigate(`/energy?id=${id}&energy=${energyPct}`)}
						tileBg={statusFor(energyPct).tile}
					/>
				</div>
			</div>
		</div>
	)
}

function SectionCard({
	title,
	percent,
	description,
	statusIcon,
	statusText,
	image,
	onClick,
	tileBg
}: {
	title: string
	percent: number
	description: string
	statusIcon: string
	statusText: string
	image: string
	onClick: () => void
	tileBg: string
}) {
	return (
		<button onClick={onClick} style={{
			textAlign: 'left',
			background: '#ffffff',
			borderRadius: 22,
			padding: 10,
			cursor: 'pointer',
			display: 'grid',
			gap: 8,
			boxShadow: '0 10px 26px rgba(0,0,0,0.12)',
			border: '1px solid #e2e8f0',
			minHeight: 100
		}}>
			<div style={{ display: 'grid', gridTemplateColumns: 'minmax(96px, auto) 1fr auto', alignItems: 'start', gap: 12 }}>
				<div style={{ alignSelf: 'start' }}>
					<div style={{
						width: 84,
						height: 84,
						borderRadius: 16,
						background: tileBg,
						position: 'relative',
						display: 'grid',
						placeItems: 'center',
						overflow: 'hidden',
					}}>
						<img src={image} alt={title} style={{ width: 44, height: 44, objectFit: 'contain', filter: 'invert(100%)' }} />
						<div style={{
							position: 'absolute',
							left: 0,
							right: 0,
							bottom: 0,
							height: 26,
							background: '#0b0f1a',
							color: 'white',
							display: 'grid',
							placeItems: 'center',
							fontWeight: 900,
							fontSize: 'clamp(14px, 4.2vw, 18px)'
						}}>{percent}%</div>
					</div>
				</div>
				<div>
					<div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
						<div style={{ fontWeight: 800, fontSize: 'clamp(18px,5vw,22px)', color: '#374151' }}>{title}</div>
					</div>
					<div style={{ color: '#6b7280', fontSize: 'clamp(12px,3.2vw,14px)' }}>{description}</div>
				</div>
				{/* Right control column */}
				<div style={{ alignSelf: 'stretch', display: 'grid', alignContent: 'space-between', justifyItems: 'center', gap: 8 }}>
					<div style={{ display: 'grid', justifyItems: 'center', gap: 4, marginTop: 2 }}>
						<img src={statusIcon} alt={statusText} style={{ width: 28, height: 28, objectFit: 'contain' }} />
						<span style={{ color: '#64748b', fontWeight: 800, fontSize: 12 }}>{statusText}</span>
					</div>
					<span style={{ width: 42, height: 42, borderRadius: 999, background: '#fbb328', color: 'white', display: 'grid', placeItems: 'center', fontWeight: 800, marginBottom: 2 }}>→</span>
				</div>
			</div>
		</button>
	)
}

function pill(bg: string, border?: string) { return { background: bg, color: bg === '#111827' ? 'white' : '#0f172a', border: border ? `1px solid ${border}` : 'none', borderRadius: 999, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties }


