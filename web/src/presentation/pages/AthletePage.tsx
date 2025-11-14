import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { forecastService, athleteService } from '@r1/core'
import { WaterIntakeVariants } from '../components/WaterIntakeVariants'
import { Sparkline } from '../components/charts/Sparkline'
import { Maximizable } from '../components/Maximizable'
import { Pie } from '../components/charts/Pie'
import { DonutGauge } from '../components/charts/DonutGauge'
import { Radar } from '../components/charts/Radar'
import { MeasurementsPage } from './AttributePage'
import { NutritionPage } from './NutritionPage'
import { SleepPage } from './SleepPage'

interface AthleteSummary {
    id: string
    name: string
    overall: number
    mind: number
    body: number
    energy: number
}

export function AthletePage() {
    const params = useParams()
    const athleteId = params.id || 'a1'
    const [athlete, setAthlete] = useState<AthleteSummary | null>(null)
    const [forecastOverall, setForecastOverall] = useState<{ date: string, score: number, projected?: boolean }[]>([])
    const [forecastMind, setForecastMind] = useState<typeof forecastOverall>([])
    const [forecastBody, setForecastBody] = useState<typeof forecastOverall>([])
    const [forecastEnergy, setForecastEnergy] = useState<typeof forecastOverall>([])
    const [section, setSection] = useState<'overall' | 'body' | 'nutrition' | 'water' | 'sleep'>('overall')
    const navigate = useNavigate()

    useEffect(() => {
        athleteService.get(athleteId).then(a => setAthlete({
            id: a.id,
            name: a.name,
            overall: a.scores.overall,
            mind: a.scores.mind,
            body: a.scores.body,
            energy: a.scores.energy
        }))
    }, [athleteId])

    useEffect(() => {
        forecastService.get(athleteId).then(setForecastOverall)
        forecastService.get(athleteId, 'mind').then(setForecastMind)
        forecastService.get(athleteId, 'body').then(setForecastBody)
        forecastService.get(athleteId, 'energy').then(setForecastEnergy)
    }, [athleteId])

    return (
        <div>
            <h2>Athlete: {athlete?.name || 'Loading…'}</h2>
            <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
                {(['overall','body','nutrition','water','sleep'] as const).map(s => (
                    <button key={s} onClick={() => setSection(s)}
                        style={{
                            border: '1px solid #e2e8f0', borderRadius: 999, padding: '6px 10px', cursor: 'pointer',
                            background: section === s ? '#111827' : 'white', color: section === s ? 'white' : '#0f172a'
                        }}>{s[0].toUpperCase() + s.slice(1)}</button>
                ))}
            </div>

            {section === 'overall' && (
                <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={{ fontWeight: 700 }}>{new Date().toLocaleDateString()}</div>
                        <button title="Check In" style={{ background: '#111827', color: 'white', border: 'none', borderRadius: 999, padding: '8px 12px', cursor: 'pointer' }}>Check In</button>
                    </div>

                    <div style={{ display: 'grid', gap: 12 }}>
                        <SectionCard
                            title="Overall"
                            score={athlete?.overall}
                            level={levelFromScore(athlete?.overall)}
                            imageUrl="/r1-logo-transparent.png"
                            description="Your combined readiness across mind, body, and energy."
                            onView={() => navigate(`/athlete/${athleteId}/overall`)}
                            accent="#111827"
                        />
                        <SectionCard
                            title="Mind"
                            score={athlete?.mind}
                            level={levelFromScore(athlete?.mind)}
                            imageUrl="/r1-logo-transparent.png"
                            description="Focus, confidence, and mental freshness today."
                            onView={() => navigate(`/athlete/${athleteId}/mind`)}
                            accent="#60a5fa"
                        />
                        <SectionCard
                            title="Body"
                            score={athlete?.body}
                            level={levelFromScore(athlete?.body)}
                            imageUrl="/r1-logo-transparent.png"
                            description="Muscle readiness, soreness, and physical recovery."
                            onView={() => navigate(`/athlete/${athleteId}/body`)}
                            accent="#22c55e"
                        />
                        <SectionCard
                            title="Energy"
                            score={athlete?.energy}
                            level={levelFromScore(athlete?.energy)}
                            imageUrl="/r1-logo-transparent.png"
                            description="Fuel, sleep, and overall energy available."
                            onView={() => navigate(`/athlete/${athleteId}/energy`)}
                            accent="#f59e0b"
                        />
                    </div>

                    <section style={{ marginTop: 24 }}>
                        <h3>Forecast (7–14d)</h3>
                        <Maximizable title="Forecast (7–14d) — Overall" renderLarge={() => <Sparkline points={forecastOverall} width={900} height={200} min={0} max={100} />}>
                            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                                <Sparkline points={forecastOverall} responsive min={0} max={100} />
                            </div>
                        </Maximizable>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, marginTop: 12 }}>
                            <Maximizable title="Forecast — Mind" renderLarge={() => <Sparkline points={forecastMind} width={900} height={200} color="#60a5fa" min={0} max={100} />}>
                                <MiniForecast title="Mind" points={forecastMind} color="#60a5fa" />
                            </Maximizable>
                            <Maximizable title="Forecast — Body" renderLarge={() => <Sparkline points={forecastBody} width={900} height={200} color="#22c55e" min={0} max={100} />}>
                                <MiniForecast title="Body" points={forecastBody} color="#22c55e" />
                            </Maximizable>
                            <Maximizable title="Forecast — Energy" renderLarge={() => <Sparkline points={forecastEnergy} width={900} height={200} color="#f59e0b" min={0} max={100} />}>
                                <MiniForecast title="Energy" points={forecastEnergy} color="#f59e0b" />
                            </Maximizable>
                        </div>
                    </section>

                    <section style={{ marginTop: 24 }}>
                        <h3>Readiness — Visuals</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                                <div style={{ fontWeight: 600, marginBottom: 6 }}>Readiness Mix (Pie)</div>
                                <div style={{ display: 'grid', placeItems: 'center' }}>
                                    <Pie
                                        slices={[
                                            { label: 'Mind', value: athlete?.mind || 0, color: '#60a5fa' },
                                            { label: 'Body', value: athlete?.body || 0, color: '#22c55e' },
                                            { label: 'Energy', value: athlete?.energy || 0, color: '#f59e0b' }
                                        ]}
                                    />
                                </div>
                            </div>

                            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                                <div style={{ fontWeight: 600, marginBottom: 6 }}>Overall Gauge (Ring)</div>
                                <div style={{ display: 'grid', placeItems: 'center' }}>
                                    <DonutGauge percent={athlete?.overall || 0} label="Overall" />
                                </div>
                            </div>

                            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                                <div style={{ fontWeight: 600, marginBottom: 6 }}>Mind / Body / Energy (Radar)</div>
                                <div style={{ display: 'grid', placeItems: 'center' }}>
                                    <Radar
                                        dimensions={[
                                            { label: 'Mind', value: athlete?.mind || 0, max: 100 },
                                            { label: 'Body', value: athlete?.body || 0, max: 100 },
                                            { label: 'Energy', value: athlete?.energy || 0, max: 100 }
                                        ]}
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                </>
            )}

            {section === 'body' && (
                <MeasurementsPage athleteId={athleteId} />
            )}

            {section === 'nutrition' && (
                <NutritionPage athleteId={athleteId} />
            )}

            {section === 'water' && (
                <section style={{ marginTop: 12 }}>
                    <h3>Daily Habit Bonus — Water</h3>
                    <WaterIntakeVariants athleteId={athleteId} />
                </section>
            )}

            {section === 'sleep' && (
                <SleepPage athleteId={athleteId} />
            )}
        </div>
    )
}

function ScoreCard({ title, score, children }: { title: string, score: number | undefined | null, children?: React.ReactNode }) {
    return (
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, background: 'white' }}>
            <div style={{ fontWeight: 600 }}>{title}</div>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{typeof score === 'number' ? score : '—'}</div>
            {children}
        </div>
    )
}

function MiniForecast({ title, points, color }: { title: string, points: { score: number, projected?: boolean }[], color: string }) {
    return (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>{title}</div>
            <Sparkline points={points} color={color} projectedColor={color} />
        </div>
    )
}

function StackScore({ label, value, accent }: { label: string, value: number | undefined | null, accent: string }) {
    return (
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontWeight: 700 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: accent }}>{typeof value === 'number' ? value : '—'}</div>
        </div>
    )
}

function SectionCard({ title, score, level, imageUrl, description, onView, accent }: {
    title: string,
    score: number | undefined | null,
    level: string,
    imageUrl: string,
    description: string,
    onView: () => void,
    accent: string
}) {
    return (
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden', background: 'white' }}>
            <div style={{ position: 'relative', height: 140, background: '#f8fafc' }}>
                <img src={imageUrl} alt={title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 12 }}>
                    <div>
                        <div style={{ fontSize: 12, color: '#475569' }}>{title}</div>
                        <div style={{ fontSize: 32, fontWeight: 800, color: accent }}>{typeof score === 'number' ? score : '—'}</div>
                    </div>
                    <div style={{ alignSelf: 'start', background: '#111827', color: 'white', borderRadius: 999, padding: '4px 10px', fontSize: 12 }}>Level: {level}</div>
                </div>
            </div>
            <div style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ color: '#475569' }}>{description}</div>
                <button onClick={onView} style={{ background: accent, color: 'white', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer' }}>View</button>
            </div>
        </div>
    )
}

function levelFromScore(value: number | undefined | null): string {
    if (typeof value !== 'number') return '—'
    if (value >= 85) return 'High'
    if (value >= 70) return 'Moderate'
    return 'Low'
}
