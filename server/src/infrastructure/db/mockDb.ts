/**
 * Mock in-memory data store used for local development and demos.
 * This simulates persistence and simple computed data (e.g., forecast generation).
 * Replace with real persistence by implementing the same Ports in an adapter.
 */
import { Athlete, Team, Message, WaterLog, ForecastPoint, AthleteSettings, Profile } from "../../domain/types";

type User = { id: string; role: 'athlete' | 'coach' | 'parent'; name: string; athleteId?: string; teamId?: string }

const users: User[] = [
    { id: 'u1', role: 'athlete', name: 'Jordan A', athleteId: 'a1' },
    { id: 'u2', role: 'coach', name: 'Coach Alex', teamId: 't1' },
    { id: 'u3', role: 'parent', name: 'Taylor B', athleteId: 'a1' },
]

const athletes: Athlete[] = [
    { id: "a1", name: "Jordan A.", teamId: "t1", scores: { overall: 82, mind: 79, body: 86, energy: 80 } },
    { id: "a2", name: "Mia K.", teamId: "t1", scores: { overall: 78, mind: 75, body: 79, energy: 80 } },
    { id: "a3", name: "Lee P.", teamId: "t1", scores: { overall: 86, mind: 82, body: 90, energy: 84 } },
];

const teams: Team[] = [
    { id: "t1", name: "Eagles U16", playerIds: ["a1", "a2", "a3"] },
];

const messages: Message[] = [
    { id: "m1", from: "coach:c1", to: "athlete:a1", text: "Great session.", timestamp: new Date().toISOString() },
    { id: "m2", from: "athlete:a1", to: "coach:c1", text: "Thanks!", timestamp: new Date().toISOString() },
];

const waterLogs: WaterLog[] = [
    { id: "w1", athleteId: "a1", amountMl: 250, timestamp: new Date().toISOString() },
    { id: "w2", athleteId: "a1", amountMl: 500, timestamp: new Date().toISOString() },
];

const athleteSettings: AthleteSettings[] = [
    { athleteId: "a1", waterGoalMl: 2000 },
    { athleteId: "a2", waterGoalMl: 2000 },
    { athleteId: "a3", waterGoalMl: 2000 },
];

const profiles: Profile[] = [
    { athleteId: 'a1', username: 'jordan', email: 'jordan@example.com' }
]

function generateForecast(athleteId: string, category: keyof Athlete['scores'] = 'overall'): ForecastPoint[] {
    const a = athletes.find(a => a.id === athleteId)
    const base = a?.scores[category] ?? 75;
    const out: ForecastPoint[] = [];
    for (let i = -6; i <= 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const noise = Math.sin((i + (category === 'mind' ? 0.3 : category === 'body' ? 0.6 : category === 'energy' ? 0.9 : 0)) / 2) * 4 + (Math.random() * 4 - 2);
        const score = Math.max(50, Math.min(95, Math.round(base + noise)));
        out.push({ date: d.toISOString().slice(0, 10), score, projected: i > 0 });
    }
    return out;
}

export const mockDb = {
    users,
    athletes,
    teams,
    messages,
    waterLogs,
    athleteSettings,
    profiles,
    generateForecast,
    getUserByRole(role: User['role']) { return users.find(u => u.role === role) },
    getTeamAthletes(teamId: string) {
        const team = teams.find(t => t.id === teamId)
        if (!team) return [] as Athlete[]
        return team.playerIds.map(id => athletes.find(a => a.id === id)).filter(Boolean) as Athlete[]
    },
    getTeamDistribution(teamId: string, category: keyof Athlete['scores'] = 'overall') {
        const team = teams.find(t => t.id === teamId);
        if (!team) return [] as number[];
        return team.playerIds.map(id => {
            const a = athletes.find(a => a.id === id)
            return a ? a.scores[category] : 0
        });
    },
    addMessage(msg: Message) {
        messages.push(msg);
    },
    addWaterLog(log: WaterLog) {
        waterLogs.push(log);
    },
    getWaterGoal(athleteId: string): number {
        return athleteSettings.find(s => s.athleteId === athleteId)?.waterGoalMl ?? 2000;
    },
    setWaterGoal(athleteId: string, goalMl: number) {
        const s = athleteSettings.find(s => s.athleteId === athleteId);
        if (s) s.waterGoalMl = goalMl; else athleteSettings.push({ athleteId, waterGoalMl: goalMl });
    },
    getProfile(athleteId: string): Profile | undefined {
        return profiles.find(p => p.athleteId === athleteId)
    },
    upsertProfile(p: Profile) {
        const idx = profiles.findIndex(x => x.athleteId === p.athleteId)
        if (idx >= 0) profiles[idx] = p; else profiles.push(p)
        return p
    }
};
