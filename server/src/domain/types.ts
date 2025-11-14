export type ScoreCategory = "overall" | "mind" | "body" | "energy";

export interface Athlete {
    id: string;
    name: string;
    teamId?: string;
    scores: Record<ScoreCategory, number>;
}

export interface AthleteSettings {
    athleteId: string;
    waterGoalMl: number;
}

export interface Team {
    id: string;
    name: string;
    playerIds: string[];
}

export interface ForecastPoint {
    date: string; // ISO date string
    score: number; // 0-100
    projected?: boolean;
}

export interface Message {
    id: string;
    from: string; // coach|parent|athlete:ID
    to: string;   // coach|parent|athlete:ID
    text: string;
    timestamp: string; // ISO
}

export interface WaterLog {
    id: string;
    athleteId: string;
    amountMl: number;
    timestamp: string; // ISO
}

export interface Profile {
    athleteId: string;
    username: string;
    email: string;
    photoDataUrl?: string;
    mascotUrl?: string;
}
