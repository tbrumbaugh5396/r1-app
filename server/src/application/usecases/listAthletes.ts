import { Athlete } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function listAthletes(ports: Ports): Athlete[] {
	return ports.athletes.list();
}


