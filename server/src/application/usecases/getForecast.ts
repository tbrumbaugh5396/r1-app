import { ForecastPoint, Athlete } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function getForecastForAthlete(ports: Ports, athleteId: string, category: keyof Athlete['scores'] = 'overall'): ForecastPoint[] {
	return ports.forecast.generate(athleteId, category);
}
