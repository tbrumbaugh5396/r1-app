import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { athleteService } from '@r1/core'

export function MindReadinessPage({ athleteId = 'a1' }: { athleteId?: string }) {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const activeAthleteId = searchParams.get('id') || athleteId || 'a1'
    const [todayDesc, setTodayDesc] = useState('Breathe, narrow focus cues, and positive self-talk before key reps.')
    // initialize from localStorage synchronously for no-flicker first paint
    const initialMindLevel = (() => {
        try {
            const fromParam = searchParams.get('mind')
            if (fromParam) {
                const n = Math.max(0, Math.min(100, Number(fromParam)))
                if (!Number.isNaN(n)) return n >= 85 ? 3 : n >= 70 ? 2 : 1
            }
            const lvl = localStorage.getItem(`r1-mind-level-${activeAthleteId}`)
            if (lvl) return Math.max(1, Math.min(3, Number(lvl)))
            const raw = localStorage.getItem(`r1-mind-score-${activeAthleteId}`)
            if (raw) {
                const n = Number(raw)
                if (!Number.isNaN(n)) return n >= 85 ? 3 : n >= 70 ? 2 : 1
            }
        } catch {}
        return 2
    })()
    const initialFlow = (() => {
        try {
            const fromParam = searchParams.get('mind')
            if (fromParam) {
                const n = Math.max(0, Math.min(100, Number(fromParam)))
                if (!Number.isNaN(n)) return n
            }
            const raw = localStorage.getItem(`r1-mind-score-${activeAthleteId}`)
            if (raw) {
                const n = Math.max(0, Math.min(100, Number(raw)))
                if (!Number.isNaN(n)) return n
            }
        } catch {}
        return 78
    })()
    const [yesterdayLevel, setYesterdayLevel] = useState<'fun' | 'good' | 'great'>(initialMindLevel === 1 ? 'fun' : initialMindLevel === 2 ? 'good' : 'great')
    const [mindHabitLevel, setMindHabitLevel] = useState<number>(initialMindLevel) // 1 fun, 2 good, 3 great
    const [flowPct, setFlowPct] = useState(initialFlow)
    const gradient = 'linear-gradient(180deg, #005951 0%, #55b1a4 100%)'

    const overviewRef = useRef<HTMLTextAreaElement | null>(null)
    useEffect(() => {
        const el = overviewRef.current
        if (!el) return
        el.style.height = 'auto'
        el.style.height = Math.min(el.scrollHeight, 160) + 'px'
    }, [todayDesc])

    const indicatorPos = useMemo(() => {
        if (yesterdayLevel === 'fun') return '12%'
        if (yesterdayLevel === 'good') return '50%'
        return '88%'
    }, [yesterdayLevel])

    function onDragMindLevel(v: number) {
        const level = Math.max(1, Math.min(3, Math.round(v)))
        setMindHabitLevel(level)
        setYesterdayLevel(level === 1 ? 'fun' : level === 2 ? 'good' : 'great')
        // Map level → flow percent and persist for overview
        const mapped = level === 1 ? 42 : level === 2 ? 70 : 90
        setFlowPct(mapped)
        try {
            localStorage.setItem(`r1-mind-score-${activeAthleteId}`, String(mapped))
            localStorage.setItem(`r1-mind-level-${activeAthleteId}`, String(level))
        } catch {}
    }

    useEffect(() => {
        const mindParam = searchParams.get('mind')
        if (mindParam) {
            // If the overview passed an explicit score, keep it and don't overwrite with service value.
            return
        }
        athleteService.get(activeAthleteId).then(a => {
            if (typeof a?.scores?.mind === 'number') setFlowPct(a.scores.mind)
        }).catch(() => {})
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeAthleteId, searchParams])
    useEffect(() => {
        // Load override from localStorage if present
        try {
            const levelRaw = localStorage.getItem(`r1-mind-level-${activeAthleteId}`)
            if (levelRaw) {
                const lvl = Math.max(1, Math.min(3, Number(levelRaw)))
                setMindHabitLevel(lvl)
                setYesterdayLevel(lvl === 1 ? 'fun' : lvl === 2 ? 'good' : 'great')
                const mapped = lvl === 1 ? 42 : lvl === 2 ? 70 : 90
                setFlowPct(mapped)
                return
            }
            const raw = localStorage.getItem(`r1-mind-score-${activeAthleteId}`)
            if (raw) setFlowPct(Math.max(0, Math.min(100, Number(raw))))
        } catch {}
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeAthleteId])

    return (
        <div style={{ minHeight: '100vh', background: gradient, position: 'relative', overflow: 'hidden' }}>
            <div style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button onClick={() => navigate(`/athlete/${activeAthleteId}`)} style={pill('#ffffff', '#e2e8f0')}>← Mind</button>
                <button style={pill('#111827')}>Check In</button>
            </div>

            <div style={{ maxWidth: 900, margin: '0 auto', padding: 12, boxSizing: 'border-box', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', paddingBottom: 120 }}>
                <div style={{ background: '#ffffff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
                    <div style={{ background: gradient, color: 'white', padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontWeight: 800, fontSize: 'clamp(14px, 3.6vw, 18px)' }}>Flow</div>
                        <div style={{ fontSize: 'clamp(18px, 6vw, 28px)', fontWeight: 800 }}>{flowPct}%</div>
                    </div>

                    <div style={{ padding: 12, display: 'grid', gap: 12, overflow: 'hidden' }}>
                        <div style={card()}>
                            <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 'clamp(12px, 3.2vw, 14px)' }}>Yesterday’s Mind Habits</div>
                            {(() => {
                                const pct = ((mindHabitLevel - 1) / 2) * 100
                                const sliderBg = `linear-gradient(90deg, #005951 0%, #55b1a4 ${pct}%, #e5e7eb ${pct}%, #e5e7eb 100%)`
                                return (
                                    <div style={{ display: 'grid', gap: 6 }}>
                                        <input type="range" min={1} max={3} step={1} value={mindHabitLevel}
                                            onChange={e => onDragMindLevel(Number(e.target.value))}
                                            style={{
                                                WebkitAppearance: 'none',
                                                appearance: 'none',
                                                width: '100%',
                                                height: 10,
                                                borderRadius: 999,
                                                background: sliderBg,
                                                outline: 'none',
                                                touchAction: 'none'
                                            } as React.CSSProperties}
                                        />
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b' }}>
                                            <span>Fun</span><span>Good</span><span>Great</span>
                                        </div>
                                    </div>
                                )
                            })()}
                        </div>

                        <div style={{ ...card(), textAlign: 'center', maxWidth: 640, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
                            <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 'clamp(12px, 3.2vw, 14px)' }}>Today’s Overview</div>
                            <textarea
                                value={todayDesc}
                                onChange={e => setTodayDesc(e.target.value)}
                                ref={overviewRef}
                                rows={3}
                                style={{
                                    display: 'block',
                                    maxWidth: 560,
                                    width: '100%',
                                    margin: '0 auto',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 8,
                                    padding: 10,
                                    fontSize: 'clamp(14px, 3.4vw, 16px)',
                                    lineHeight: 1.35,
                                    textAlign: 'center',
                                    overflow: 'hidden',
                                    resize: 'none',
                                    boxSizing: 'border-box'
                                } as React.CSSProperties}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 'calc(env(safe-area-inset-bottom, 0px) + 48px)', width: 'min(92vw, 900px)', zIndex: 20, boxSizing: 'border-box', pointerEvents: 'auto' }}>
                <div style={{ display: 'grid', gap: 8 }}>
                    <button style={ghostCta()}>
                        <span>Practice Mind Ready</span>
                        <span style={arrowBadge()}>→</span>
                    </button>
                    <button style={ghostCta()}>
                        <span>Game Mind Ready</span>
                        <span style={arrowBadge()}>→</span>
                    </button>
                </div>
            </div>
        </div>
    )
}

function card() { return { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 } as React.CSSProperties }
function pill(bg: string, border?: string) { return { background: bg, color: bg === '#111827' ? 'white' : '#0f172a', border: border ? `1px solid ${border}` : 'none', borderRadius: 999, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties }
function ghostCta() {
    return {
        background: 'transparent',
        color: 'white',
        border: '2px solid #ffffff',
        borderRadius: 999,
        padding: '12px 14px',
        cursor: 'pointer',
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
    } as React.CSSProperties
}
function arrowBadge() {
    return {
        display: 'inline-grid',
        placeItems: 'center',
        width: 28,
        height: 28,
        borderRadius: 999,
        background: '#fbb328',
        color: 'white',
        fontWeight: 800
    } as React.CSSProperties
}


