import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { forecastService, type ForecastPoint, athleteService, type Athlete, profileService, type ProfileData } from '@r1/core'
import { Histogram } from '../components/charts/Histogram'
import { Sparkline } from '../components/charts/Sparkline'
import { Maximizable } from '../components/Maximizable'

export function ParentPage() {
    const navigate = useNavigate()
    const [method, setMethod] = useState('R1 Index')
    const [subcategory, setSubcategory] = useState<'overall' | 'mind' | 'body' | 'energy'>('overall')
    const [forecast, setForecast] = useState<ForecastPoint[]>([])
    const [children, setChildren] = useState<Athlete[]>([])
    const [profiles, setProfiles] = useState<Record<string, ProfileData>>({})

    useEffect(() => {
        forecastService.get('a1', subcategory).then(setForecast)
    }, [subcategory])

    useEffect(() => {
        // In this mock, we load all athletes as 'children'. Replace with parent-specific query if available.
        athleteService.list().then(setChildren)
    }, [])

    useEffect(() => {
        (async () => {
            const map: Record<string, ProfileData> = {}
            await Promise.all(children.map(async c => {
                try { map[c.id] = await profileService.getProfile(c.id) } catch {}
            }))
            setProfiles(map)
        })()
    }, [children])

    const values14 = forecast.map(p => p.score)

    const colorsByCat: Record<'overall' | 'mind' | 'body' | 'energy', string> = {
        overall: '#111827', mind: '#60a5fa', body: '#22c55e', energy: '#f59e0b'
    }

    return (
        <div>
            <h2>Parent</h2>
            <section style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ fontWeight: 700 }}>My Athletes</div>
                    <button onClick={() => navigate('/athlete')} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>Add Athlete</button>
                </div>
                <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 6 }}>
                    {children.map(c => (
                        <button key={c.id} onClick={() => navigate(`/athlete/${c.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'white', border: '1px solid #e2e8f0', borderRadius: 999, padding: '6px 10px', cursor: 'pointer' }}>
                            <span style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', background: '#f1f5f9', display: 'inline-block' }}>
                                <img src={profiles[c.id]?.photoDataUrl || '/profile-presets/r1-front.png'} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </span>
                            <span>{c.name}</span>
                        </button>
                    ))}
                </div>
            </section>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <label>Scoring method:</label>
                <select value={method} onChange={e => setMethod(e.target.value)}>
                    <option>R1 Index</option>
                    <option>Percentile</option>
                    <option>Z-Score</option>
                </select>
                <label>Sub-category:</label>
                <select value={subcategory} onChange={e => setSubcategory(e.target.value as any)}>
                    <option value="overall">Overall</option>
                    <option value="mind">Mind</option>
                    <option value="body">Body</option>
                    <option value="energy">Energy</option>
                </select>
            </div>

            <section style={{ marginTop: 12 }}>
                <div style={{ display: 'grid', gap: 12 }}>
                    {children.map(c => (
                        <div key={c.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', background: '#f1f5f9', border: '1px solid #e2e8f0' }}>
                                        <img src={profiles[c.id]?.photoDataUrl || '/profile-presets/r1-front.png'} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                    <div style={{ fontWeight: 700 }}><Link to={`/athlete/${c.id}`}>{c.name}</Link></div>
                                </div>
                                <button onClick={() => navigate(`/athlete/${c.id}`)} style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>Edit</button>
                            </div>
                            <div style={{ color: '#64748b', marginTop: 8 }}>Progress: Overall {c.scores.overall} — Mind {c.scores.mind}, Body {c.scores.body}, Energy {c.scores.energy}</div>
                            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ color: '#64748b' }}>Coach: Coach Alex</div>
                                <div title="Coach linked" style={{ width: 12, height: 12, borderRadius: '50%', background: '#22c55e' }} />
                            </div>
                            <div style={{ marginTop: 8 }}>
                                <button style={{ border: '1px solid #e2e8f0', background: 'white', borderRadius: 999, padding: '6px 10px', cursor: 'pointer' }}>Add Coach</button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Forecast (Next 7d)</h3>
                <Maximizable title={`Forecast — ${subcategory}`} renderLarge={() => <Sparkline points={forecast} width={900} height={200} min={0} max={100} color={colorsByCat[subcategory]} projectedColor={colorsByCat[subcategory]} />}>
                    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                        <Sparkline points={forecast} responsive min={0} max={100} color={colorsByCat[subcategory]} projectedColor={colorsByCat[subcategory]} />
                    </div>
                </Maximizable>
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Distribution of Athlete Scoring (14d)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                    <Maximizable title="Distribution — Overall" renderLarge={() => <Histogram values={values14} width={900} height={260} color={colorsByCat.overall} />}>
                        <Card title="Overall"><Histogram values={values14} responsive color={colorsByCat.overall} /></Card>
                    </Maximizable>
                    <Maximizable title="Distribution — Mind" renderLarge={() => <MiniLarge category="mind" />}>
                        <Card title="Mind"><MiniDist category="mind" /></Card>
                    </Maximizable>
                    <Maximizable title="Distribution — Body" renderLarge={() => <MiniLarge category="body" />}>
                        <Card title="Body"><MiniDist category="body" /></Card>
                    </Maximizable>
                    <Maximizable title="Distribution — Energy" renderLarge={() => <MiniLarge category="energy" />}>
                        <Card title="Energy"><MiniDist category="energy" /></Card>
                    </Maximizable>
                </div>
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Messaging</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button>Message Coach</button>
                    <button>Message Athlete</button>
                    <button>QR</button>
                </div>
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Plain-language summary</h3>
                <p>Jordan’s overall readiness is trending up this week. Sleep improved. Consider light recovery if soreness rises after Friday practice.</p>
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Safety recommendations</h3>
                <ul>
                    <li>Hydration goal 2.0 L/day</li>
                    <li>Watch for signs of overtraining</li>
                    <li>If pain persists &gt;48h, consult a professional</li>
                </ul>
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>FAQs</h3>
                <details>
                    <summary>What do the scores mean?</summary>
                    <p>Scores range 0–100. 60–74 = Moderate, 75–89 = Good, 90+ = High.</p>
                </details>
                <details>
                    <summary>How is forecast computed?</summary>
                    <p>Mock linear model with trend and seasonality in this demo.</p>
                </details>
                <details>
                    <summary>Privacy</summary>
                    <p>Mock; see production policy for details.</p>
                </details>
            </section>
        </div>
    )
}

function Card({ title, children }: { title: string, children: React.ReactNode }) {
    return (
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>{title}</div>
            {children}
        </div>
    )
}

function MiniDist({ category }: { category: 'overall' | 'mind' | 'body' | 'energy' }) {
    const [points, setPoints] = useState<ForecastPoint[]>([])
    useEffect(() => { forecastService.get('a1', category).then(setPoints) }, [category])
    const color = category === 'mind' ? '#60a5fa' : category === 'body' ? '#22c55e' : category === 'energy' ? '#f59e0b' : '#111827'
    return <Histogram values={points.map(p => p.score)} responsive color={color} />
}

function MiniLarge({ category }: { category: 'overall' | 'mind' | 'body' | 'energy' }) {
    const [points, setPoints] = useState<ForecastPoint[]>([])
    useEffect(() => { forecastService.get('a1', category).then(setPoints) }, [category])
    return <Histogram values={points.map(p => p.score)} width={900} height={260} />
}
