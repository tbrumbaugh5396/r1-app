import { Athlete } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function getAthleteById(ports: Ports, athleteId: string): Athlete | undefined {
	return ports.athletes.findById(athleteId);
}
