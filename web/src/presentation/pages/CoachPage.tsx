import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Histogram } from '../components/charts/Histogram'
import { Sparkline } from '../components/charts/Sparkline'
import { Maximizable } from '../components/Maximizable'
import { apiClient, profileService, type ProfileData } from '@r1/core'

interface Team { id: string; name: string }
interface Athlete { id: string; name: string; scores: { overall: number; mind: number; body: number; energy: number } }

export function CoachPage() {
    const [teams, setTeams] = useState<Team[]>([])
    const [teamId, setTeamId] = useState<string>('t1')
    const [athletes, setAthletes] = useState<Athlete[]>([])
    const [dist, setDist] = useState<{ [k: string]: number[] }>({})
    const [profiles, setProfiles] = useState<Record<string, ProfileData>>({})

    useEffect(() => {
        apiClient.get('/teams').then(res => res.json()).then(setTeams)
    }, [])

    useEffect(() => {
        if (!teamId) return
        apiClient.get(`/teams/${teamId}/athletes`).then(res => res.json()).then(setAthletes)
            ; (async () => {
                const cats = ['overall', 'mind', 'body', 'energy'] as const
                const items: any = {}
                for (const c of cats) {
                    const res = await apiClient.get(`/teams/${teamId}/distribution?category=${c}`)
                    const data = await res.json()
                    items[c] = data.distribution as number[]
                }
                setDist(items)
            })()
    }, [teamId])

    useEffect(() => {
        // fetch profile pictures for displayed athletes
        (async () => {
            const map: Record<string, ProfileData> = {}
            await Promise.all(athletes.map(async a => {
                try {
                    map[a.id] = await profileService.getProfile(a.id)
                } catch {}
            }))
            setProfiles(map)
        })()
    }, [athletes])

    return (
        <div>
            <h2>Coach</h2>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <label>Team:</label>
                <select value={teamId} onChange={e => setTeamId(e.target.value)}>
                    {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
            </div>

            <section style={{ marginTop: 24 }}>
                <h3>Distributions</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                    <Maximizable title="Distribution — Overall" renderLarge={() => <Histogram values={dist.overall || []} width={900} height={260} />}>
                        <Card title="Overall"><Histogram values={dist.overall || []} responsive /></Card>
                    </Maximizable>
                    <Maximizable title="Distribution — Mind" renderLarge={() => <Histogram values={dist.mind || []} width={900} height={260} color="#60a5fa" />}>
                        <Card title="Mind"><Histogram values={dist.mind || []} color="#60a5fa" responsive /></Card>
                    </Maximizable>
                    <Maximizable title="Distribution — Body" renderLarge={() => <Histogram values={dist.body || []} width={900} height={260} color="#22c55e" />}>
                        <Card title="Body"><Histogram values={dist.body || []} color="#22c55e" responsive /></Card>
                    </Maximizable>
                    <Maximizable title="Distribution — Energy" renderLarge={() => <Histogram values={dist.energy || []} width={900} height={260} color="#f59e0b" />}>
                        <Card title="Energy"><Histogram values={dist.energy || []} color="#f59e0b" responsive /></Card>
                    </Maximizable>
                </div>
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Weekly Trends (Team Average)</h3>
                <TeamTrends teamId={teamId} athletes={athletes} />
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Heatmap — Current Scores</h3>
                <Heatmap athletes={athletes} />
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Z-Scores</h3>
                <ZScores athletes={athletes} />
            </section>

            <section style={{ marginTop: 24 }}>
                <h3>Readiness Dashboard</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <Th>Player</Th>
                                <Th>Mind</Th>
                                <Th>Body</Th>
                                <Th>Energy</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {athletes.map(a => (
                                <tr key={a.id}>
                                    <Td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{ width: 36, height: 36, borderRadius: '50%', overflow: 'hidden', background: '#f1f5f9', border: '1px solid #e2e8f0' }}>
                                                <img src={profiles[a.id]?.photoDataUrl || '/profile-presets/r1-front.png'} alt={a.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                            <Link to={`/athlete/${a.id}`}>{a.name}</Link>
                                        </div>
                                    </Td>
                                    <Td>{a.scores.mind}</Td>
                                    <Td>{a.scores.body}</Td>
                                    <Td>{a.scores.energy}</Td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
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

function Th({ children }: { children: React.ReactNode }) {
    return <th style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0', padding: '8px' }}>{children}</th>
}

function Td({ children }: { children: React.ReactNode }) {
    return <td style={{ borderBottom: '1px solid #f1f5f9', padding: '8px' }}>{children}</td>
}

function avgSeries(series: number[][]): number[] {
    if (!series.length) return []
    const len = Math.min(...series.map(s => s.length))
    const out: number[] = []
    for (let i = 0; i < len; i++) {
        let sum = 0
        for (const s of series) sum += s[i]
        out.push(Math.round(sum / series.length))
    }
    return out
}

function TeamTrends({ teamId, athletes }: { teamId: string, athletes: Athlete[] }) {
    const [mind, setMind] = useState<number[]>([])
    const [body, setBody] = useState<number[]>([])
    const [energy, setEnergy] = useState<number[]>([])
    useEffect(() => {
        (async () => {
            const getCat = async (cat: 'mind' | 'body' | 'energy') => {
                const arr = await Promise.all(athletes.map(a => apiClient.get(`/forecast/${a.id}?category=${cat}`).then(r => r.json()).then(d => d.points as { score: number }[])))
                return avgSeries(arr.map(points => points.map(p => p.score)))
            }
            setMind(await getCat('mind'))
            setBody(await getCat('body'))
            setEnergy(await getCat('energy'))
        })()
    }, [teamId, athletes])
    return (
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                <div>
                    <div style={{ fontWeight: 600, marginBottom: 6 }}>Mind</div>
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 8 }}>
                        <Sparkline points={mind.map((s, i) => ({ date: String(i), score: s }))} responsive color="#60a5fa" projectedColor="#60a5fa" min={0} max={100} />
                    </div>
                </div>
                <div>
                    <div style={{ fontWeight: 600, marginBottom: 6 }}>Body</div>
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 8 }}>
                        <Sparkline points={body.map((s, i) => ({ date: String(i), score: s }))} responsive color="#22c55e" projectedColor="#22c55e" min={0} max={100} />
                    </div>
                </div>
                <div>
                    <div style={{ fontWeight: 600, marginBottom: 6 }}>Energy</div>
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 8 }}>
                        <Sparkline points={energy.map((s, i) => ({ date: String(i), score: s }))} responsive color="#f59e0b" projectedColor="#f59e0b" min={0} max={100} />
                    </div>
                </div>
            </div>
        </div>
    )
}

function Heatmap({ athletes }: { athletes: Athlete[] }) {
    const cols: Array<{ key: keyof Athlete['scores']; label: string; color: string }> = [
        { key: 'mind', label: 'Mind', color: '#60a5fa' },
        { key: 'body', label: 'Body', color: '#22c55e' },
        { key: 'energy', label: 'Energy', color: '#f59e0b' }
    ]
    function bg(score: number, color: string) {
        const t = Math.max(0, Math.min(1, (score - 50) / 50))
        return `linear-gradient(180deg, ${color}33, ${color}66 ${t * 100}%, transparent ${t * 100}%)`
    }
    return (
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <Th>Player</Th>
                        {cols.map(c => <Th key={c.key}>{c.label}</Th>)}
                    </tr>
                </thead>
                <tbody>
                    {athletes.map(a => (
                        <tr key={a.id}>
                            <Td>{a.name}</Td>
                            {cols.map(c => (
                                <Td key={String(c.key)}>
                                    <div style={{ background: bg(a.scores[c.key], c.color), borderRadius: 8, padding: '6px 8px', textAlign: 'center' }}>{a.scores[c.key]}</div>
                                </Td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

function ZScores({ athletes }: { athletes: Athlete[] }) {
    const cats: Array<{ key: keyof Athlete['scores']; label: string }> = [
        { key: 'mind', label: 'Mind' }, { key: 'body', label: 'Body' }, { key: 'energy', label: 'Energy' }
    ]
    const means: any = {}
    const stds: any = {}
    for (const c of cats) {
        const vals = athletes.map(a => a.scores[c.key])
        const mean = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length)
        const sd = Math.sqrt(vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / Math.max(1, vals.length)) || 1
        means[c.key] = mean; stds[c.key] = sd
    }
    function z(score: number, key: keyof Athlete['scores']) { return ((score - means[key]) / stds[key]).toFixed(2) }
    return (
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <Th>Player</Th>
                        {cats.map(c => <Th key={c.key}>{c.label}</Th>)}
                    </tr>
                </thead>
                <tbody>
                    {athletes.map(a => (
                        <tr key={a.id}>
                            <Td>{a.name}</Td>
                            {cats.map(c => (
                                <Td key={String(c.key)}>{z(a.scores[c.key], c.key)}</Td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
