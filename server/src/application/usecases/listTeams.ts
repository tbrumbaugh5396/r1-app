import { Team } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function listTeams(ports: Ports): Team[] {
	return ports.teams.list();
}


