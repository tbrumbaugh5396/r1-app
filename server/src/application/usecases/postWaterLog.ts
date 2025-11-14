import { WaterLog } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function postWaterLog(ports: Ports, athleteId: string, amountMl: number): WaterLog {
    const log: WaterLog = {
		id: `w${ports.water.listLogsByDate(athleteId, new Date().toISOString().slice(0,10)).length + 1}`,
        athleteId,
        amountMl,
        timestamp: new Date().toISOString(),
    };
	ports.water.addLog(log);
    return log;
}
