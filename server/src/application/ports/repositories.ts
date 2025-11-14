/**
 * Port interfaces for the application layer.
 * These define what the domain/use cases need from the outside world (DBs, SDKs, services).
 * Infrastructure must implement these contracts; use cases depend on Ports, not concrete tech.
 */
import { Athlete, Team, Message, WaterLog, ForecastPoint, Profile, ScoreCategory } from "../../domain/types";

export type UserRole = 'athlete' | 'coach' | 'parent';
export type AppUser = { id: string; role: UserRole; name: string; athleteId?: string; teamId?: string };

export interface AthletesRepository {
	list(): Athlete[];
	findById(id: string): Athlete | undefined;
}

export interface TeamsRepository {
	list(): Team[];
	listAthletes(teamId: string): Athlete[];
	getDistribution(teamId: string, category: ScoreCategory): number[];
}

export interface MessagesRepository {
	list(): Message[];
	add(msg: Message): void;
}

export interface WaterRepository {
	listLogsByDate(athleteId: string, isoDate: string): WaterLog[];
	addLog(log: WaterLog): void;
	getGoal(athleteId: string): number;
	setGoal(athleteId: string, goalMl: number): void;
}

export interface ForecastRepository {
	generate(athleteId: string, category: ScoreCategory): ForecastPoint[];
}

export interface UsersRepository {
	getUserByRole(role: UserRole): AppUser | undefined;
	findByIdAndRole(userId: string, role: UserRole): AppUser | undefined;
}

export interface ProfilesRepository {
	getProfile(athleteId: string): Profile | undefined;
	upsertProfile(p: Profile): Profile;
}

export interface Ports {
	athletes: AthletesRepository;
	teams: TeamsRepository;
	messages: MessagesRepository;
	water: WaterRepository;
	forecast: ForecastRepository;
	users: UsersRepository;
	profiles: ProfilesRepository;
}


