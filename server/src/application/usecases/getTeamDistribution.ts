import { Athlete } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function getTeamDistribution(ports: Ports, teamId: string, category: keyof Athlete['scores'] = 'overall'): number[] {
	return ports.teams.getDistribution(teamId, category);
}
