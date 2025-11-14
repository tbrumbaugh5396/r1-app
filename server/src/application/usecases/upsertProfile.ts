import { Profile } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function upsertProfile(ports: Ports, p: Profile): Profile {
	return ports.profiles.upsertProfile(p);
}


