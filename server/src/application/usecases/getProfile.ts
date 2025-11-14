import { Profile } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function getProfile(ports: Ports, athleteId: string): Profile | undefined {
	return ports.profiles.getProfile(athleteId);
}


