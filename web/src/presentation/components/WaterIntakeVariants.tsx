import { useEffect, useMemo, useState } from 'react'
import { waterService, type WaterLog } from '@r1/core'

interface WaterState {
	goalMl: number
	consumedMl: number
	progress: number
	logs?: WaterLog[]
}

const colors = {
	bg: '#f8fafc',
	card: '#ffffff',
	border: '#e2e8f0',
	text: '#0f172a',
	subtext: '#64748b',
	blue1: '#60a5fa',
	blue2: '#3b82f6',
	blue3: '#0ea5e9',
	accent: '#22c55e'
}

export function WaterIntakeVariants({ athleteId = 'a1' }: { athleteId?: string }) {
	const [state, setState] = useState<WaterState>({ goalMl: 2000, consumedMl: 0, progress: 0, logs: [] })
	const [goalDraft, setGoalDraft] = useState<number>(2000)
	const [custom, setCustom] = useState<number>(250)
	const [expanded, setExpanded] = useState<null | 'drop' | 'bottle' | 'waterfall' | 'ring' | 'thermo'>(null)
	const pct = Math.round(state.progress * 100)

	async function refresh() {
		const s = await waterService.getToday(athleteId)
		setState(s)
		setGoalDraft(s.goalMl)
	}

	useEffect(() => { refresh() }, [athleteId])

	const bottleFillPct = `${Math.min(100, Math.max(0, pct))}%`

	async function onSetGoal() {
		const g = Math.max(250, Math.min(10000, Math.round(goalDraft)))
		await waterService.setGoal(athleteId, g)
		await refresh()
	}

	async function onQuick(amount: number) {
		await waterService.log(athleteId, amount)
		await refresh()
	}

	async function onCustomLog() {
		const amt = Math.max(50, Math.min(2000, Math.round(custom)))
		await waterService.log(athleteId, amt)
		await refresh()
	}

	return (
		<div>
			<div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
				<strong>Today:</strong>
				<span>{state.consumedMl} ml / {state.goalMl} ml</span>
				<span style={{ color: colors.subtext }}>({pct}%)</span>
				<span style={{ marginLeft: 12 }}>Set goal:</span>
				<input type="number" min={250} step={50} value={goalDraft}
					onChange={e => setGoalDraft(Number(e.target.value))}
					style={{ width: 110, padding: '6px 8px', border: `1px solid ${colors.border}`, borderRadius: 8 }} />
				<button onClick={onSetGoal} style={btnStyle(colors.accent)}>Save</button>
				<span style={{ marginLeft: 12 }}>Log:</span>
				<div style={{ display: 'flex', gap: 8 }}>
					{[100, 250, 500].map(v => (
						<button key={v} onClick={() => onQuick(v)} style={btnStyle(colors.blue2)}>+{v} ml</button>
					))}
				</div>
				<input type="number" min={50} step={50} value={custom}
					onChange={e => setCustom(Number(e.target.value))}
					style={{ width: 110, padding: '6px 8px', border: `1px solid ${colors.border}`, borderRadius: 8 }} />
				<button onClick={onCustomLog} style={btnStyle(colors.blue3)}>Add</button>
			</div>

			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
				<Card title="Water (Drop)" onExpand={() => setExpanded('drop')}>
					<div style={{ display: 'grid', placeItems: 'center', height: 180 }}>
						<div style={{ position: 'relative', width: 90, height: 120 }}>
							<div style={dropStyle()} />
							<div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'white', fontWeight: 700 }}>{pct}%</div>
						</div>
					</div>
					<Sub>{state.consumedMl} / {state.goalMl} ml</Sub>
				</Card>

				<Card title="Water (Bottle)" onExpand={() => setExpanded('bottle')}>
					<div style={{ position: 'relative', height: 200, display: 'grid', placeItems: 'center' }}>
						<div style={{ position: 'relative', width: 110, height: 180 }}>
							<div style={bottleOutline()} />
							<div style={{ position: 'absolute', left: 10, right: 10, bottom: 10, height: `calc(100% - 40px)`, borderRadius: 12, overflow: 'hidden' }}>
								<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bottleFillPct, background: `linear-gradient(180deg, ${colors.blue1}, ${colors.blue2})` }} />
							</div>
							<div style={{ position: 'absolute', bottom: 14, width: '100%', textAlign: 'center', color: colors.text, fontWeight: 700 }}>{pct}%</div>
						</div>
					</div>
					<Sub>{state.consumedMl} / {state.goalMl} ml</Sub>
				</Card>

				<Card title="Water (Waterfall)" onExpand={() => setExpanded('waterfall')}>
					<div style={{ height: 180, display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', alignItems: 'end', gap: 6 }}>
						{Array.from({ length: 8 }).map((_, i) => (
							<div key={i} style={{
								height: `${60 + (i * 8) % 100}px`,
								background: `linear-gradient(180deg, ${colors.blue3}, ${colors.blue2})`,
								borderRadius: 8,
								opacity: 0.8
							}} />
						))}
					</div>
					<Sub>{pct}% — {state.consumedMl} / {state.goalMl} ml</Sub>
				</Card>

				<Card title="Water (Ring)" onExpand={() => setExpanded('ring')}>
					<div style={{ height: 200, display: 'grid', placeItems: 'center' }}>
						<Ring percent={pct} />
					</div>
					<Sub>{state.consumedMl} / {state.goalMl} ml</Sub>
				</Card>

				<Card title="Water (Thermometer)" onExpand={() => setExpanded('thermo')}>
					<div style={{ height: 200, display: 'flex', alignItems: 'end', gap: 12 }}>
						<div style={{ width: 32, height: 160, borderRadius: 16, background: colors.bg, border: `1px solid ${colors.border}`, position: 'relative', overflow: 'hidden' }}>
							<div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: bottleFillPct, background: `linear-gradient(180deg, ${colors.blue1}, ${colors.blue2})` }} />
						</div>
						<div style={{ fontWeight: 700 }}>{pct}%</div>
					</div>
					<Sub>{state.consumedMl} / {state.goalMl} ml</Sub>
				</Card>
			</div>

			{!!state.logs?.length && (
				<div style={{ marginTop: 16 }}>
					<div style={{ fontWeight: 600, marginBottom: 8 }}>Today’s logs</div>
					<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
						{state.logs!.slice().reverse().map(l => (
							<span key={l.id} style={{ background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 999, padding: '6px 10px' }}>
								+{l.amountMl} ml at {new Date(l.timestamp).toLocaleTimeString()}
							</span>
						))}
					</div>
				</div>
			)}

			{expanded && (
				<div style={backdrop()} onClick={() => setExpanded(null)}>
					<div style={modal()} onClick={e => e.stopPropagation()}>
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
							<div style={{ fontWeight: 700 }}>Water — {expanded}</div>
							<button onClick={() => setExpanded(null)} style={{ border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 8px', background: 'white' }}>Close</button>
						</div>
						<div style={{ display: 'grid', placeItems: 'center', minHeight: 300 }}>
							{expanded === 'drop' && (
								<div style={{ position: 'relative', width: 200, height: 260 }}><div style={dropStyle()} /></div>
							)}
							{expanded === 'bottle' && (
								<div style={{ position: 'relative', width: 260, height: 420 }}>
									<div style={bottleOutline()} />
									<div style={{ position: 'absolute', left: 20, right: 20, bottom: 20, height: `calc(100% - 80px)`, borderRadius: 16, overflow: 'hidden' }}>
										<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bottleFillPct, background: `linear-gradient(180deg, ${colors.blue1}, ${colors.blue2})` }} />
									</div>
								</div>
							)}
							{expanded === 'waterfall' && (
								<div style={{ width: 900 }}>
									<div style={{ height: 300, display: 'grid', gridTemplateColumns: 'repeat(16, 1fr)', alignItems: 'end', gap: 8 }}>
										{Array.from({ length: 16 }).map((_, i) => (
											<div key={i} style={{
												height: `${80 + (i * 10) % 180}px`,
												background: `linear-gradient(180deg, ${colors.blue3}, ${colors.blue2})`,
												borderRadius: 10,
												opacity: 0.85
											}} />
										))}
									</div>
								</div>
							)}
							{expanded === 'ring' && (
								<div style={{ transform: 'scale(1.5)' }}><Ring percent={pct} /></div>
							)}
							{expanded === 'thermo' && (
								<div style={{ height: 380, display: 'flex', alignItems: 'end', gap: 16 }}>
									<div style={{ width: 64, height: 320, borderRadius: 24, background: colors.bg, border: `1px solid ${colors.border}`, position: 'relative', overflow: 'hidden' }}>
										<div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: bottleFillPct, background: `linear-gradient(180deg, ${colors.blue1}, ${colors.blue2})` }} />
									</div>
									<div style={{ fontWeight: 700, fontSize: 24 }}>{pct}%</div>
								</div>
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	)
}

function btnStyle(bg: string) {
	return {
		background: bg,
		color: 'white',
		border: 'none',
		borderRadius: 10,
		padding: '8px 12px',
		cursor: 'pointer'
	} as React.CSSProperties
}

function Card({ title, children, onExpand }: { title: string, children: React.ReactNode, onExpand?: () => void }) {
	return (
		<div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.06)', position: 'relative' }}>
			<button onClick={onExpand} title="Expand" style={{ position: 'absolute', right: 8, top: 8, border: '1px solid #e2e8f0', background: 'white', borderRadius: 8, padding: '4px 8px', cursor: 'pointer' }}>⤢</button>
			<div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
			{children}
		</div>
	)
}

function Sub({ children }: { children: React.ReactNode }) {
	return <div style={{ color: colors.subtext, marginTop: 6 }}>{children}</div>
}

function dropStyle(): React.CSSProperties {
	return {
		position: 'absolute',
		inset: 0,
		background: `radial-gradient(closest-side, ${colors.blue1}, ${colors.blue2})`,
		clipPath: 'path("M45 0 C65 30, 90 55, 90 85 C90 105, 70 120, 45 120 C20 120, 0 105, 0 85 C0 55, 25 30, 45 0 Z")',
		filter: 'drop-shadow(0 6px 18px rgba(59,130,246,0.35))'
	}
}

function bottleOutline(): React.CSSProperties {
	return {
		position: 'absolute',
		inset: 0,
		borderRadius: 16,
		border: `2px solid ${colors.border}`,
		background: colors.bg
	}
}

function Ring({ percent }: { percent: number }) {
	const size = 140
	const stroke = 12
	const r = (size - stroke) / 2
	const c = 2 * Math.PI * r
	const offset = c - (percent / 100) * c
	return (
		<svg width={size} height={size}>
			<defs>
				<linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%">
					<stop offset="0%" stopColor={colors.blue1} />
					<stop offset="100%" stopColor={colors.blue2} />
				</linearGradient>
			</defs>
			<circle cx={size / 2} cy={size / 2} r={r} stroke={colors.bg} strokeWidth={stroke} fill="none" />
			<circle cx={size / 2} cy={size / 2} r={r} stroke="url(#g)" strokeWidth={stroke} strokeLinecap="round" fill="none"
				strokeDasharray={`${c} ${c}`} strokeDashoffset={offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
			<text x="50%" y="52%" dominantBaseline="middle" textAnchor="middle" fontWeight={700} fill={colors.text}>{percent}%</text>
		</svg>
	)
}

function backdrop() { return { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'grid', placeItems: 'center' } as React.CSSProperties }
function modal() { return { width: '90vw', maxWidth: 1000, background: 'white', borderRadius: 12, padding: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' } as React.CSSProperties }


