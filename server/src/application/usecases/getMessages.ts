import { Message } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function getMessages(ports: Ports, filter?: { athleteId?: string; teamId?: string }): Message[] {
	const all = ports.messages.list();
	if (!filter) return all;
    const { athleteId } = filter;
	if (!athleteId) return all;
	return all.filter(m => m.from.includes(`athlete:${athleteId}`) || m.to.includes(`athlete:${athleteId}`));
}
