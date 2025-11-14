import { Ports } from "../ports/repositories";

export function getWaterToday(ports: Ports, athleteId: string, goalMl?: number) {
	const today = new Date().toISOString().slice(0, 10);
	const logs = ports.water.listLogsByDate(athleteId, today);
	const goal = goalMl ?? ports.water.getGoal(athleteId);
    const consumedMl = logs.reduce((sum, l) => sum + l.amountMl, 0);
    const progress = Math.max(0, Math.min(1, consumedMl / goal));
    return { goalMl: goal, consumedMl, progress, logs };
}
