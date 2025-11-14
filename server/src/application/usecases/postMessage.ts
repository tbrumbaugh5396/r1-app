import { Message } from "../../domain/types";
import { Ports } from "../ports/repositories";

export function postMessage(ports: Ports, input: Omit<Message, "id" | "timestamp">): Message {
	const msg: Message = {
		id: `m${ports.messages.list().length + 1}`,
        timestamp: new Date().toISOString(),
        ...input,
    };
	ports.messages.add(msg);
    return msg;
}
