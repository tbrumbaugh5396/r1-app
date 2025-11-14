import { Athlete } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function listTeamAthletes(ports: Ports, teamId: string): Athlete[] {
	return ports.teams.listAthletes(teamId);
}


