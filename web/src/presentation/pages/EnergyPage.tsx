import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { sleepService, waterService } from '@r1/core'
import { SemiGauge } from '../components/charts/SemiGauge'

type Meal = 'breakfast' | 'snack1' | 'lunch' | 'snack2' | 'dinner'
type MealQuality = 'fun' | 'good' | 'great' | null

interface FuelLog { [meal: string]: MealQuality }

function todayKey(athleteId: string) { return `r1-fuel-${athleteId}-${new Date().toISOString().slice(0,10)}` }

export function EnergyPage({ athleteId = 'a1' }: { athleteId?: string }) {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const activeAthleteId = searchParams.get('id') || athleteId || 'a1'
    // initialize from localStorage synchronously for first paint
    const initSleep = (() => {
        try {
            const sh = localStorage.getItem(`r1-energy-sleep-hrs-${activeAthleteId}`)
            if (sh) {
                const hrs = Math.max(0, Math.min(12, Number(sh)))
                return { hrs, pct: Math.round(Math.max(0, Math.min(100, (hrs / 8) * 100))) }
            }
        } catch {}
        return { hrs: 0, pct: 0 }
    })()
    const initWater = (() => {
        try {
            const fromParam = new URLSearchParams(window.location.search).get('energy')
            if (fromParam) {
                const n = Math.max(0, Math.min(100, Number(fromParam)))
                const goal = 2000
                const consumed = Math.round((n / 100) * goal)
                return { consumed, goal, pct: n }
            }
            const wc = localStorage.getItem(`r1-energy-water-consumed-${activeAthleteId}`)
            const wg = localStorage.getItem(`r1-energy-water-goal-${activeAthleteId}`)
            if (wc || wg) {
                const goal = wg ? Math.max(250, Math.round(Number(wg))) : 2000
                const consumed = wc ? Math.max(0, Math.round(Number(wc))) : 0
                return { consumed, goal, pct: Math.round(Math.max(0, Math.min(100, (consumed / goal) * 100))) }
            }
        } catch {}
        return { consumed: 0, goal: 0, pct: 0 }
    })()
    const [sleepPct, setSleepPct] = useState(initSleep.pct)
    const [sleepHrs, setSleepHrs] = useState(initSleep.hrs)
    const [waterPct, setWaterPct] = useState(initWater.pct)
    const [waterConsumed, setWaterConsumed] = useState(initWater.consumed)
    const [waterGoal, setWaterGoal] = useState(initWater.goal)
    const [fuel, setFuel] = useState<FuelLog>({ breakfast: null, snack1: null, lunch: null, snack2: null, dinner: null })
    const [focus, setFocus] = useState('Hydrate consistently and target balanced meals.')

    // helpers
    function saveSleepHours(hrs: number) { try { localStorage.setItem(`r1-energy-sleep-hrs-${activeAthleteId}`, String(hrs)) } catch {} }
    function saveWater(consumed: number, goal: number) {
        try {
            localStorage.setItem(`r1-energy-water-consumed-${activeAthleteId}`, String(consumed))
            localStorage.setItem(`r1-energy-water-goal-${activeAthleteId}`, String(goal))
        } catch {}
    }
    function applyOverrides() {
        try {
            const sh = localStorage.getItem(`r1-energy-sleep-hrs-${activeAthleteId}`)
            if (sh) {
                const hrs = Math.max(0, Math.min(12, Number(sh)))
                setSleepHrs(hrs)
                setSleepPct(Math.round(Math.max(0, Math.min(100, (hrs / 8) * 100))))
            }
            const wc = localStorage.getItem(`r1-energy-water-consumed-${activeAthleteId}`)
            const wg = localStorage.getItem(`r1-energy-water-goal-${activeAthleteId}`)
            if (wg) {
                const g = Math.max(250, Math.round(Number(wg)))
                setWaterGoal(g)
            }
            if (wc) {
                const c = Math.max(0, Math.round(Number(wc)))
                setWaterConsumed(c)
                const g = (wg ? Math.max(250, Math.round(Number(wg))) : (waterGoal || 2000))
                setWaterPct(Math.round(Math.max(0, Math.min(100, (c / g) * 100))))
            }
        } catch {}
    }
    useEffect(() => {
        // Sleep: last night vs 8h
        const logs = sleepService.listSleep(athleteId)
        const last = logs.slice().reverse()[0]
        const hrs = last ? last.durationMin / 60 : 0
        setSleepHrs(hrs)
        setSleepPct(Math.round(Math.max(0, Math.min(100, (hrs / 8) * 100))))
        // Water: progress from service
        waterService.getToday(athleteId).then(s => {
            setWaterPct(Math.round(s.progress * 100))
            setWaterConsumed(s.consumedMl)
            setWaterGoal(s.goalMl)
            applyOverrides()
        })
        // Fuel log
        try {
            const raw = localStorage.getItem(todayKey(athleteId))
            if (raw) setFuel(JSON.parse(raw))
        } catch {}
        // Apply overrides immediately too (in case services return nothing)
        applyOverrides()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [athleteId, activeAthleteId])

    const energyPct = useMemo(() => Math.round((sleepPct + waterPct) / 2), [sleepPct, waterPct])
    const [energyHabitLevel, setEnergyHabitLevel] = useState<number>(energyPct >= 85 ? 3 : energyPct >= 70 ? 2 : 1)
    useEffect(() => {
        try {
            const lvl = localStorage.getItem(`r1-energy-level-${activeAthleteId}`)
            if (lvl) setEnergyHabitLevel(Math.max(1, Math.min(3, Number(lvl))))
        } catch {}
    }, [activeAthleteId])
    useEffect(() => {
        try { localStorage.setItem(`r1-energy-score-${activeAthleteId}`, String(energyPct)) } catch {}
    }, [energyPct, activeAthleteId])

    function setMeal(meal: Meal, quality: MealQuality) {
        const next = { ...fuel, [meal]: quality }
        setFuel(next)
        localStorage.setItem(todayKey(athleteId), JSON.stringify(next))
    }

    const gradient = 'linear-gradient(180deg, #9d530a 0%, #ee9821 100%)'

    return (
        <div style={{ minHeight: '100vh', background: gradient }}>
            <div style={{ maxWidth: 900, margin: '0 auto', padding: '12px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button onClick={() => navigate(`/athlete/${activeAthleteId}`)} style={pill('#ffffff', '#e2e8f0')}>← Energy</button>
                <button style={pill('#111827')}>Check In</button>
            </div>

            <div style={{ maxWidth: 900, margin: '0 auto', padding: 8 }}>
                <div style={{ background: '#ffffff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
                    <div style={{ background: gradient, color: 'white', padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontWeight: 800, fontSize: 'clamp(14px, 3.6vw, 18px)' }}>Build</div>
                        <div style={{ fontSize: 'clamp(18px, 6vw, 28px)', fontWeight: 800 }}>{energyPct}%</div>
                    </div>

                    <div style={{ padding: 12, display: 'grid', gap: 12 }}>
                        <div>
                            <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Yesterday’s Energy Habits</div>
                            {(() => {
                                const pct = ((energyHabitLevel - 1) / 2) * 100
                                const sliderBg = `linear-gradient(90deg, #9d530a 0%, #ee9821 ${pct}%, #e5e7eb ${pct}%, #e5e7eb 100%)`
                                return (
                                    <div style={{ display: 'grid', gap: 6 }}>
                                        <input type="range" min={1} max={3} step={1} value={energyHabitLevel}
                                            onChange={e => { const v = Number(e.target.value); setEnergyHabitLevel(v); try { localStorage.setItem(`r1-energy-level-${activeAthleteId}`, String(v)) } catch {} }}
                                            style={{
                                                WebkitAppearance: 'none',
                                                appearance: 'none',
                                                width: '100%',
                                                height: 12,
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

                        <div style={card()}>
                            <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Sleep & Hydration</div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, alignItems: 'start' }}>
                                <div>
                                    <div style={{ height: 'clamp(160px, 30vw, 220px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                                    <SemiGauge
                                        percent={sleepPct}
                                        valueText={`${sleepHrs.toFixed(1)} h`}
                                        minLabel="0h"
                                        maxLabel="8h"
                                        label="Sleep"
                                        draggable
                                        responsive
                                        onChangePercent={(p) => {
                                            const hrs = (p / 100) * 8
                                            setSleepPct(p)
                                            setSleepHrs(hrs)
                                            try { localStorage.setItem(`r1-energy-sleep-hrs-${activeAthleteId}`, String(hrs)) } catch {}
                                        }}
                                    />
                                    </div>
                                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <label style={{ fontSize: 'clamp(11px, 3vw, 12px)', color: '#64748b' }}>Hours</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={12}
                                            step={0.1}
                                            value={Number.isFinite(sleepHrs) ? sleepHrs.toFixed(1) : '0.0'}
                                            onChange={(e) => {
                                                const hrs = Math.max(0, Math.min(12, parseFloat(e.target.value || '0')))
                                                setSleepHrs(hrs)
                                                setSleepPct(Math.round(Math.max(0, Math.min(100, (hrs / 8) * 100))))
                                                try { localStorage.setItem(`r1-energy-sleep-hrs-${activeAthleteId}`, String(hrs)) } catch {}
                                            }}
                                            style={{ width: 80, border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 8px', fontSize: 'clamp(12px, 3.2vw, 14px)' }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div style={{ height: 'clamp(160px, 30vw, 220px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                                    <SemiGauge
                                        percent={waterPct}
                                        valueText={`${waterConsumed} / ${waterGoal} ml`}
                                        minLabel="0 ml"
                                        maxLabel={`${waterGoal} ml`}
                                        label="Hydration"
                                        draggable
                                        responsive
                                        onChangePercent={(p) => {
                                            setWaterPct(p)
                                            const goal = (waterGoal || 2000)
                                            const consumed = Math.round((p / 100) * goal)
                                            setWaterConsumed(consumed)
                                            try {
                                                localStorage.setItem(`r1-energy-water-consumed-${activeAthleteId}`, String(consumed))
                                                localStorage.setItem(`r1-energy-water-goal-${activeAthleteId}`, String(goal))
                                            } catch {}
                                        }}
                                    />
                                    </div>
                                    <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, alignItems: 'end' }}>
                                        <div style={{ display: 'grid', gap: 4 }}>
                                            <label style={{ fontSize: 'clamp(11px, 3vw, 12px)', color: '#64748b' }}>Consumed</label>
                                            <input
                                                type="number"
                                                min={0}
                                                step={50}
                                                value={Number.isFinite(waterConsumed) ? waterConsumed : 0}
                                                onChange={(e) => {
                                                    const val = Math.max(0, Math.round(parseFloat(e.target.value || '0')))
                                                    setWaterConsumed(val)
                                                    const goal = waterGoal || 2000
                                                    setWaterPct(Math.round(Math.max(0, Math.min(100, (val / goal) * 100))))
                                                    try {
                                                        localStorage.setItem(`r1-energy-water-consumed-${activeAthleteId}`, String(val))
                                                        localStorage.setItem(`r1-energy-water-goal-${activeAthleteId}`, String(goal))
                                                    } catch {}
                                                }}
                                                style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 8px', fontSize: 'clamp(12px, 3.2vw, 14px)' }}
                                            />
                                        </div>
                                        <div style={{ display: 'grid', gap: 4 }}>
                                            <label style={{ fontSize: 'clamp(11px, 3vw, 12px)', color: '#64748b' }}>Goal</label>
                                            <input
                                                type="number"
                                                min={250}
                                                step={50}
                                                value={Number.isFinite(waterGoal) ? waterGoal : 0}
                                                onChange={(e) => {
                                                    const goal = Math.max(250, Math.round(parseFloat(e.target.value || '0')))
                                                    setWaterGoal(goal)
                                                    setWaterPct(Math.round(Math.max(0, Math.min(100, (waterConsumed / goal) * 100))))
                                                    try {
                                                        localStorage.setItem(`r1-energy-water-consumed-${activeAthleteId}`, String(waterConsumed))
                                                        localStorage.setItem(`r1-energy-water-goal-${activeAthleteId}`, String(goal))
                                                    } catch {}
                                                }}
                                                style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 8px', fontSize: 'clamp(12px, 3.2vw, 14px)' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={card()}>
                            <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Today’s Focus</div>
                            <textarea value={focus} onChange={e => setFocus(e.target.value)} rows={3} style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: 8, padding: 8, fontSize: 'clamp(12px, 3.2vw, 14px)' }} />
                        </div>

                        <div style={card()}>
                            <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 'clamp(13px, 3.4vw, 16px)' }}>Fuel Log</div>
                            <FuelRow meal="Breakfast" value={fuel.breakfast} onChange={q => setMeal('breakfast', q)} />
                            <FuelRow meal="Snack" value={fuel.snack1} onChange={q => setMeal('snack1', q)} />
                            <FuelRow meal="Lunch" value={fuel.lunch} onChange={q => setMeal('lunch', q)} />
                            <FuelRow meal="Snack" value={fuel.snack2} onChange={q => setMeal('snack2', q)} />
                            <FuelRow meal="Dinner" value={fuel.dinner} onChange={q => setMeal('dinner', q)} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function FuelRow({ meal, value, onChange }: { meal: string, value: MealQuality, onChange: (q: MealQuality) => void }) {
    function Opt({ label, q, color }: { label: string, q: MealQuality, color: string }) {
        const active = value === q
        return <button onClick={() => onChange(q)} style={{ border: active ? `2px solid ${color}` : '1px solid #e2e8f0', background: 'white', borderRadius: 999, padding: '6px 10px', cursor: 'pointer' }}>{label}</button>
    }
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 8 }}>
            <div style={{ fontWeight: 600 }}>{meal}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Opt label="Fun" q="fun" color="#60a5fa" />
                <Opt label="Good" q="good" color="#22c55e" />
                <Opt label="Great" q="great" color="#f59e0b" />
            </div>
        </div>
    )
}

function card() { return { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 } as React.CSSProperties }
function pill(bg: string, border?: string) { return { background: bg, color: bg === '#111827' ? 'white' : '#0f172a', border: border ? `1px solid ${border}` : 'none', borderRadius: 999, padding: '8px 12px', cursor: 'pointer' } as React.CSSProperties }


