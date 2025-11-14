import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { SemiGauge } from '../components/charts/SemiGauge'

export function BodyReadinessPage({ athleteId = 'a1' }: { athleteId?: string }) {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const activeAthleteId = searchParams.get('id') || athleteId || 'a1'
    const [strengthIdx, setStrengthIdx] = useState(() => {
        try {
            const s = localStorage.getItem(`r1-body-strength-${activeAthleteId}`)
            if (s) return Math.max(0, Math.min(100, Number(s)))
        } catch {}
        return 72
    })
    const [avgLoadLevel, setAvgLoadLevel] = useState(() => {
        try {
            const s = localStorage.getItem(`r1-body-load-${activeAthleteId}`)
            if (s) return Math.max(0, Math.min(100, Number(s)))
        } catch {}
        return 65
    })
    const [todayMsg, setTodayMsg] = useState('Mobilize hips and shoulders; light eccentric work.')
    const [newExercise, setNewExercise] = useState({ name: '', sets: 3, reps: 8 })
    const [exercises, setExercises] = useState<Array<{ id: string, name: string, sets: number, reps: number, loadLevel: number, done?: boolean }>>([
        { id: 'e1', name: 'Goblet Squat', sets: 3, reps: 10, loadLevel: 3 },
        { id: 'e2', name: 'RDL', sets: 3, reps: 8, loadLevel: 3 },
        { id: 'e3', name: 'Push-ups', sets: 3, reps: 12, loadLevel: 2 }
    ])
    const [reachLevel, setReachLevel] = useState(3)
    const gradient = 'linear-gradient(180deg, #5f7838 0%, #cacf74 100%)'

    const buildPct = useMemo(() => Math.round((strengthIdx + avgLoadLevel) / 2), [strengthIdx, avgLoadLevel])

    useEffect(() => {
        // Load saved gauges
        try {
            const s = localStorage.getItem(`r1-body-strength-${activeAthleteId}`)
            const l = localStorage.getItem(`r1-body-load-${activeAthleteId}`)
            if (s) setStrengthIdx(Math.max(0, Math.min(100, Number(s))))
            if (l) setAvgLoadLevel(Math.max(0, Math.min(100, Number(l))))
        } catch {}
    }, [activeAthleteId])

    useEffect(() => {
        try { localStorage.setItem(`r1-body-strength-${activeAthleteId}`, String(strengthIdx)) } catch {}
    }, [strengthIdx, activeAthleteId])
    useEffect(() => {
        try { localStorage.setItem(`r1-body-load-${activeAthleteId}`, String(avgLoadLevel)) } catch {}
    }, [avgLoadLevel, activeAthleteId])

    // If arriving from overview with a body percent param, align build initially
    useEffect(() => {
        try {
            const sp = new URLSearchParams(window.location.search)
            const fromParam = sp.get('body')
            if (!fromParam) return
            // Skip if we already have saved gauge states
            const hasS = !!localStorage.getItem(`r1-body-strength-${activeAthleteId}`)
            const hasL = !!localStorage.getItem(`r1-body-load-${activeAthleteId}`)
            if (hasS || hasL) return
            const target = Math.max(0, Math.min(100, Number(fromParam)))
            if (Number.isNaN(target)) return
            // Keep current strength, adjust load so average equals target
            const computedLoad = Math.max(0, Math.min(100, Math.round(2 * target - strengthIdx)))
            setAvgLoadLevel(computedLoad)
        } catch {}
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeAthleteId, strengthIdx])

    useEffect(() => {
        try { localStorage.setItem(`r1-body-score-${activeAthleteId}`, String(buildPct)) } catch {}
    }, [buildPct, activeAthleteId])

    return (
        <div style={{ minHeight: '100vh', background: gradient }}>
            <div style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button onClick={() => navigate(`/athlete/${activeAthleteId}`)} style={pill('#ffffff', '#e2e8f0')}>← Body</button>
                <button style={pill('#111827')}>Check In</button>
            </div>

            <div style={{ maxWidth: 900, margin: '0 auto', padding: 12, boxSizing: 'border-box' }}>
                <div style={{ background: '#ffffff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
                    <div style={{ background: gradient, color: 'white', padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontWeight: 800, fontSize: 'clamp(14px, 3.6vw, 18px)' }}>Grow</div>
                        <div style={{ fontSize: 'clamp(18px, 6vw, 28px)', fontWeight: 800 }}>{buildPct}%</div>
                    </div>

                    <div style={{ padding: 12, display: 'grid', gap: 12 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
                            <div style={card()}>
                                <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Strength Index</div>
                                <div style={{ display: 'grid', placeItems: 'center' }}>
                                    <SemiGauge
                                        percent={strengthIdx}
                                        valueText={`${strengthIdx}%`}
                                        minLabel="0"
                                        maxLabel="100"
                                        label="Strength"
                                        showPercentText={false}
                                        draggable
                                        responsive
                                        colorStart="#5f7838"
                                        colorEnd="#cacf74"
                                        onChangePercent={(p) => setStrengthIdx(p)}
                                    />
                                </div>
                            </div>
                            <div style={card()}>
                                <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Average Load Level</div>
                                <div style={{ display: 'grid', placeItems: 'center' }}>
                                    <SemiGauge
                                        percent={avgLoadLevel}
                                        valueText={`${avgLoadLevel}%`}
                                        minLabel="0"
                                        maxLabel="100"
                                        label="Load"
                                        showPercentText={false}
                                        draggable
                                        responsive
                                        colorStart="#5f7838"
                                        colorEnd="#cacf74"
                                        onChangePercent={(p) => setAvgLoadLevel(p)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div style={card()}>
                            <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Today’s Message</div>
                            <textarea value={todayMsg} onChange={e => setTodayMsg(e.target.value)} rows={3} style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: 8, padding: 8, fontSize: 'clamp(12px, 3.2vw, 14px)' }} />
                        </div>

                        <div style={card()}>
                            <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Videos</div>
                            <div style={{ minHeight: 120, border: '1px dashed #cbd5e1', borderRadius: 12, display: 'grid', placeItems: 'center', color: '#64748b', padding: 8 }}>
                                Video area (placeholder)
                            </div>
                        </div>

                        <div style={card()}>
                            <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Exercises</div>
                            <div style={{ display: 'grid', gap: 8 }}>
                                {exercises.map(ex => (
                                    <div key={ex.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, border: '1px solid #e2e8f0', borderRadius: 10, padding: '6px 8px', flexWrap: 'wrap' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 160, flex: 1 }}>
                                            <input type="checkbox" checked={!!ex.done} onChange={e => {
                                                setExercises(prev => prev.map(it => it.id === ex.id ? { ...it, done: e.target.checked } : it))
                                            }} />
                                            <span style={{ fontWeight: 600, fontSize: 'clamp(12px, 3.2vw, 14px)' }}>{ex.name}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                            <span style={{ color: '#64748b', fontSize: 'clamp(11px, 3vw, 12px)' }}>Sets</span>
                                            <input type="number" min={1} max={10} value={ex.sets} onChange={e => {
                                                const v = Math.max(1, Math.min(10, Number(e.target.value || 1)))
                                                setExercises(prev => prev.map(it => it.id === ex.id ? { ...it, sets: v } : it))
                                            }} style={num()} />
                                            <span style={{ color: '#64748b', fontSize: 'clamp(11px, 3vw, 12px)' }}>Reps</span>
                                            <input type="number" min={1} max={30} value={ex.reps} onChange={e => {
                                                const v = Math.max(1, Math.min(30, Number(e.target.value || 1)))
                                                setExercises(prev => prev.map(it => it.id === ex.id ? { ...it, reps: v } : it))
                                            }} style={num()} />
                                        </div>
                                    </div>
                                ))}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                    <input placeholder="Exercise name" value={newExercise.name} onChange={e => setNewExercise({ ...newExercise, name: e.target.value })} style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 10px', minWidth: 180 }} />
                                    <span style={{ color: '#64748b', fontSize: 'clamp(11px, 3vw, 12px)' }}>Sets</span>
                                    <input type="number" min={1} max={10} value={newExercise.sets} onChange={e => setNewExercise({ ...newExercise, sets: Number(e.target.value || 1) })} style={num()} />
                                    <span style={{ color: '#64748b', fontSize: 'clamp(11px, 3vw, 12px)' }}>Reps</span>
                                    <input type="number" min={1} max={30} value={newExercise.reps} onChange={e => setNewExercise({ ...newExercise, reps: Number(e.target.value || 1) })} style={num()} />
                                    <button onClick={() => {
                                        if (!newExercise.name.trim()) return
                                setExercises(prev => [{ id: crypto.randomUUID(), name: newExercise.name.trim(), sets: newExercise.sets, reps: newExercise.reps, loadLevel: 3 }, ...prev])
                                        setNewExercise({ name: '', sets: 3, reps: 8 })
                                    }} style={pill('#22c55e')}>Add</button>
                                </div>
                            </div>
                        </div>

                <div style={card()}>
                    <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Load Levels by Exercise</div>
                    <div style={{ display: 'grid', gap: 8 }}>
                        {exercises.map(ex => {
                            const pct = Math.max(0, Math.min(100, ((ex.loadLevel - 1) / 4) * 100))
                            const sliderBg = `linear-gradient(90deg, #5f7838 0%, #cacf74 ${pct}%, #e5e7eb ${pct}%, #e5e7eb 100%)`
                            return (
                                <div key={ex.id} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                                    <div style={{ minWidth: 140, flex: 1, fontWeight: 600, fontSize: 'clamp(12px, 3.2vw, 14px)' }}>{ex.name}</div>
                                    <input
                                        type="range"
                                        min={1}
                                        max={5}
                                        step={1}
                                        value={ex.loadLevel}
                                        onChange={e => {
                                            const v = Number(e.target.value || 1)
                                            setExercises(prev => prev.map(it => it.id === ex.id ? { ...it, loadLevel: v } : it))
                                        }}
                                        style={{
                                            flex: 1,
                                            minWidth: 160,
                                            WebkitAppearance: 'none',
                                            appearance: 'none',
                                            height: 10,
                                            borderRadius: 999,
                                            background: sliderBg,
                                            outline: 'none',
                                            touchAction: 'none'
                                        } as React.CSSProperties}
                                    />
                                    <div style={{ width: 32, textAlign: 'center', fontWeight: 700 }}>{ex.loadLevel}</div>
                                </div>
                            )
                        })}
                    </div>
                </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function card() { return { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 } as React.CSSProperties }
function pill(bg: string, border?: string) { return { background: bg, color: bg === '#111827' ? 'white' : '#0f172a', border: border ? `1px solid ${border}` : 'none', borderRadius: 999, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties }
function num() { return { width: 64, border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 8px' } as React.CSSProperties }


