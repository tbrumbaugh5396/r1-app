import { useEffect, useMemo, useState } from 'react'
import { Sparkline } from '../components/charts/Sparkline'
import { DonutGauge } from '../components/charts/DonutGauge'
import { Pie } from '../components/charts/Pie'
import { sleepService, type SleepLog, type SleepQuality } from '@r1/core'

const colors = { border: '#e2e8f0', card: '#ffffff', sub: '#64748b', text: '#0f172a', bg: '#f8fafc' }

export function SleepPage({ athleteId = 'a1' }: { athleteId?: string }) {
	const [logs, setLogs] = useState<SleepLog[]>([])
	const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0,10))
	const [start, setStart] = useState<string>('22:30')
	const [end, setEnd] = useState<string>('06:30')
	const [quality, setQuality] = useState<SleepQuality>('Good')
	const [notes, setNotes] = useState<string>('')

	useEffect(() => {
		setLogs(sleepService.listSleep(athleteId))
	}, [athleteId])

	function add() {
		if (!date || !start || !end) return
		setLogs(sleepService.addSleep(athleteId, { date, start, end, quality, notes }))
		setNotes('')
	}

	function remove(id: string) {
		setLogs(sleepService.removeSleep(athleteId, id))
	}

	const last = logs.slice().reverse()[0]
	const lastNight = last ? { durationHrs: (last.durationMin/60), quality: last.quality || '—' } : { durationHrs: 0, quality: '—' }
	const trend = useMemo(() => {
		const target = 8
		const actualScores = logs.slice(-7).map(l => {
			const pct = ((l.durationMin/60) / target) * 100
			return Math.max(0, Math.min(100, Math.round(pct)))
		})
		const needed = Math.max(0, 7 - actualScores.length)
		const avg = actualScores.length ? Math.round(actualScores.reduce((a, b) => a + b, 0) / actualScores.length) : 0
		const projected = Array.from({ length: needed }).map(() => avg)
		const combined = [...actualScores, ...projected]
		return combined.map((s, i) => ({ score: s, projected: i >= actualScores.length }))
	}, [logs])

	const targetHours = 8
	const lastHrs = lastNight.durationHrs
	const scorePct = Math.max(0, Math.min(100, Math.round((lastHrs / targetHours) * 100)))
	const pieSlices = useMemo(() => {
		const asleep = Math.min(targetHours, Math.max(0, lastHrs))
		const gap = Math.max(0, targetHours - asleep)
		const surplus = Math.max(0, lastHrs - targetHours)
		const slices = [] as { label: string, value: number, color: string }[]
		if (asleep > 0) slices.push({ label: 'Asleep', value: asleep, color: '#60a5fa' })
		if (gap > 0) slices.push({ label: 'Gap to target', value: gap, color: '#e2e8f0' })
		if (surplus > 0) slices.push({ label: 'Surplus', value: surplus, color: '#22c55e' })
		return slices
	}, [lastHrs])

	return (
		<div>
			<h2>Sleep</h2>
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
				<div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 12 }}>
					<div style={{ fontWeight: 700, marginBottom: 8 }}>Last Night</div>
					<div style={{ fontSize: 28, fontWeight: 700 }}>{lastNight.durationHrs.toFixed(1)} h</div>
					<div style={{ color: colors.sub }}>Quality: {lastNight.quality}</div>
				</div>
				<div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 12 }}>
					<div style={{ fontWeight: 700, marginBottom: 8 }}>7-day Trend & Forecast</div>
					<div style={{ width: '100%' }}>
						<Sparkline points={trend} min={0} max={100} responsive />
					</div>
				</div>
				<div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 12 }}>
					<div style={{ fontWeight: 700, marginBottom: 8 }}>Sleep Score</div>
					<div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', alignItems: 'center', gap: 12 }}>
						<div style={{ display: 'grid', placeItems: 'center' }}>
							<DonutGauge percent={scorePct} label="vs 8h" />
						</div>
						<div>
							<div style={{ color: colors.sub, marginBottom: 8 }}>Last night: {lastHrs.toFixed(1)} h (target {targetHours} h)</div>
							<div style={{ display: 'grid', gridTemplateColumns: 'auto', gap: 8 }}>
								<div>
									<div style={{ fontSize: 12, color: colors.sub, marginBottom: 4 }}>Composition</div>
									<div style={{ display: 'grid', placeItems: 'start' }}>
										<Pie slices={pieSlices} size={120} />
									</div>
								</div>
								<div style={{ fontSize: 12, color: colors.sub, justifySelf: 'start' }}>
									<div><span style={{ color: '#60a5fa' }}>●</span> Asleep</div>
									<div><span style={{ color: '#e2e8f0' }}>●</span> Gap to target</div>
									<div><span style={{ color: '#22c55e' }}>●</span> Surplus</div>
								</div>
							</div>
						</div>
					</div>
				</div>
				<div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 12 }}>
					<div style={{ fontWeight: 700, marginBottom: 8 }}>Log Sleep</div>
					<div style={{ display: 'grid', gap: 8 }}>
						<Labeled label="Date"><input type="date" value={date} onChange={e => setDate(e.target.value)} style={input()} /></Labeled>
						<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
							<Labeled label="Start"><input type="time" value={start} onChange={e => setStart(e.target.value)} style={input()} /></Labeled>
							<Labeled label="End"><input type="time" value={end} onChange={e => setEnd(e.target.value)} style={input()} /></Labeled>
						</div>
						<Labeled label="Quality">
							<select value={quality} onChange={e => setQuality(e.target.value as SleepQuality)} style={input()}>
								<option value="Poor">Poor</option>
								<option value="OK">OK</option>
								<option value="Good">Good</option>
								<option value="Great">Great</option>
							</select>
						</Labeled>
						<Labeled label="Notes"><input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" style={input()} /></Labeled>
						<div><button onClick={add} style={btn()}>Save</button></div>
					</div>
				</div>
				<div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 12 }}>
					<div style={{ fontWeight: 700, marginBottom: 8 }}>Recent Logs</div>
					<div style={{ display: 'grid', gap: 8 }}>
						{logs.length === 0 && <div style={{ color: colors.sub }}>No logs yet.</div>}
						{logs.slice().reverse().map(l => (
							<div key={l.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 10 }}>
								<div>
									<div style={{ fontWeight: 600 }}>{l.date}</div>
									<div style={{ color: colors.sub }}>{l.start} → {l.end} • {(l.durationMin/60).toFixed(1)} h{l.quality ? ` • ${l.quality}` : ''}</div>
								</div>
								<button onClick={() => remove(l.id)} title="Remove" style={iconBtn()}>✕</button>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	)
}

function Labeled({ label, children }: { label: string, children: React.ReactNode }) {
	return (
		<label style={{ display: 'grid', gap: 4 }}>
			<span style={{ fontSize: 12, color: colors.sub }}>{label}</span>
			{children}
		</label>
	)
}

function input() { return { padding: '8px 10px', border: `1px solid ${colors.border}`, borderRadius: 8, width: '100%' } as React.CSSProperties }
function btn() { return { background: '#22c55e', color: 'white', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties }
function iconBtn() { return { background: 'white', border: `1px solid ${colors.border}`, borderRadius: 8, padding: '6px 8px', cursor: 'pointer' } as React.CSSProperties }


