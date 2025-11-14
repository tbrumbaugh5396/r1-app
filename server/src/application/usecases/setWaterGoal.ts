import { Ports } from "../ports/repositories";

export function setWaterGoal(ports: Ports, athleteId: string, goalMl: number) {
	ports.water.setGoal(athleteId, goalMl)
    return { athleteId, goalMl }
}
