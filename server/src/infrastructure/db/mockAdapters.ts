/**
 * Infrastructure adapters that implement application Ports over the mockDb.
 * This is the only place that knows about the mockDb schema and behavior.
 * The rest of the app (use cases) talks to these via interfaces, not directly.
 */
import { mockDb } from "./mockDb";
import { Ports, AthletesRepository, TeamsRepository, MessagesRepository, WaterRepository, ForecastRepository, UsersRepository, ProfilesRepository, AppUser } from "../../application/ports/repositories";
import { Athlete, Message, Team, WaterLog, ScoreCategory, Profile } from "../../domain/types";

function makeAthletesRepo(): AthletesRepository {
	return {
		list(): Athlete[] {
			return mockDb.athletes;
		},
		findById(id: string): Athlete | undefined {
			return mockDb.athletes.find(a => a.id === id);
		}
	};
}

function makeTeamsRepo(): TeamsRepository {
	return {
		list(): Team[] {
			return mockDb.teams;
		},
		listAthletes(teamId: string): Athlete[] {
			return mockDb.getTeamAthletes(teamId);
		},
		getDistribution(teamId: string, category: ScoreCategory): number[] {
			return mockDb.getTeamDistribution(teamId, category);
		}
	};
}

function makeMessagesRepo(): MessagesRepository {
	return {
		list(): Message[] {
			return mockDb.messages;
		},
		add(msg: Message): void {
			mockDb.addMessage(msg);
		}
	};
}

function makeWaterRepo(): WaterRepository {
	return {
		listLogsByDate(athleteId: string, isoDate: string): WaterLog[] {
			return mockDb.waterLogs.filter(w => w.athleteId === athleteId && w.timestamp.slice(0, 10) === isoDate);
		},
		addLog(log: WaterLog): void {
			mockDb.addWaterLog(log);
		},
		getGoal(athleteId: string): number {
			return mockDb.getWaterGoal(athleteId);
		},
		setGoal(athleteId: string, goalMl: number): void {
			mockDb.setWaterGoal(athleteId, goalMl);
		}
	};
}

function makeForecastRepo(): ForecastRepository {
	return {
		generate(athleteId: string, category: ScoreCategory) {
			return mockDb.generateForecast(athleteId, category);
		}
	};
}

function makeUsersRepo(): UsersRepository {
	return {
		getUserByRole(role: AppUser['role']): AppUser | undefined {
			return mockDb.getUserByRole(role) as AppUser | undefined;
		},
		findByIdAndRole(userId: string, role: AppUser['role']): AppUser | undefined {
			return (mockDb.users as unknown as AppUser[]).find(u => u.id === userId && u.role === role);
		}
	};
}

function makeProfilesRepo(): ProfilesRepository {
	return {
		getProfile(athleteId: string): Profile | undefined {
			return mockDb.getProfile(athleteId);
		},
		upsertProfile(p: Profile): Profile {
			return mockDb.upsertProfile(p);
		}
	};
}

export function makeMockPorts(): Ports {
	return {
		athletes: makeAthletesRepo(),
		teams: makeTeamsRepo(),
		messages: makeMessagesRepo(),
		water: makeWaterRepo(),
		forecast: makeForecastRepo(),
		users: makeUsersRepo(),
		profiles: makeProfilesRepo()
	};
}


