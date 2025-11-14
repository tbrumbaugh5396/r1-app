import { Ports } from "../ports/repositories";

export function getWaterGoal(ports: Ports, athleteId: string) {
	const goalMl = ports.water.getGoal(athleteId);
	return { athleteId, goalMl };
}


