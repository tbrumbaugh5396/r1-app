import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { athleteService, forecastService } from '@r1/core'
import { Sparkline } from '../components/charts/Sparkline'

interface AthleteSummary { id: string; name: string; scores: { overall: number; mind: number; body: number; energy: number } }

function useAthleteAndForecast(section: 'overall' | 'mind' | 'body' | 'energy') {
    const params = useParams()
    const athleteId = params.id || 'a1'
    const [athlete, setAthlete] = useState<AthleteSummary | null>(null)
    const [forecast, setForecast] = useState<{ date: string, score: number, projected?: boolean }[]>([])
    useEffect(() => { athleteService.get(athleteId).then(setAthlete) }, [athleteId])
    useEffect(() => { forecastService.get(athleteId, section === 'overall' ? undefined : section).then(setForecast) }, [athleteId, section])
    return { athleteId, athlete, forecast }
}

function SectionDetail({ section, title, accent }: { section: 'overall' | 'mind' | 'body' | 'energy', title: string, accent: string }) {
    const nav = useNavigate()
    const { athleteId, athlete, forecast } = useAthleteAndForecast(section)
    const score = athlete ? athlete.scores[section] : undefined
    const level = levelFromScore(score)

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <button onClick={() => nav(`/athlete/${athleteId}`)} style={{ background: 'transparent', border: '1px solid #e2e8f0', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>← Back</button>
                <div style={{ fontWeight: 800 }}>{title}</div>
                <button title="Check" style={{ background: accent, color: 'white', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>Check</button>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden', background: 'white' }}>
                <div style={{ position: 'relative', height: 180, background: '#f8fafc' }}>
                    <img src="/r1-logo-transparent.png" alt={title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }} />
                    <div style={{ position: 'absolute', inset: 0, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                            <div style={{ fontSize: 12, color: '#475569' }}>Today</div>
                            <div style={{ fontSize: 36, fontWeight: 800, color: accent }}>{typeof score === 'number' ? score : '—'}</div>
                        </div>
                        <div style={{ background: '#111827', color: 'white', borderRadius: 999, padding: '4px 10px', fontSize: 12 }}>Level: {level}</div>
                    </div>
                </div>
                <div style={{ padding: 12 }}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Forecast</div>
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 8 }}>
                        <Sparkline points={forecast} responsive min={0} max={100} color={accent} projectedColor={accent} />
                    </div>
                </div>
                <div style={{ padding: 12, color: '#475569' }}>
                    Aim to hit your key goals for {title.toLowerCase()} today. Stay consistent and adapt as needed.
                </div>
                <div style={{ display: 'flex', gap: 10, padding: 12 }}>
                    <button style={{ background: '#0ea5e9', color: 'white', border: 'none', borderRadius: 999, padding: '10px 14px', cursor: 'pointer' }}>Practice Ready</button>
                    <button style={{ background: '#22c55e', color: 'white', border: 'none', borderRadius: 999, padding: '10px 14px', cursor: 'pointer' }}>Game Ready</button>
                </div>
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

export function OverallDetailPage() { return <SectionDetail section="overall" title="Overall" accent="#111827" /> }
export function MindDetailPage() { return <SectionDetail section="mind" title="Mind" accent="#60a5fa" /> }
export function BodyDetailPage() { return <SectionDetail section="body" title="Body" accent="#22c55e" /> }
export function EnergyDetailPage() { return <SectionDetail section="energy" title="Energy" accent="#f59e0b" /> }


