/**
 * Express server entrypoint.
 * - Wires the HTTP router at /api
 * - Starts on PORT (default 4000), with automatic retry if the port is in use
 * This file contains no business logic; it only hosts transport concerns.
 */
import express from "express";
import cors from "cors";
import { buildRouter } from "./interfaces/http/router";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", buildRouter());

const DEFAULT_PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

function start(port: number, attemptsLeft = 10) {
	const server = app.listen(port, () => {
		console.log(`Mock API listening on http://localhost:${port}`);
	});
	server.on('error', (err: any) => {
		if (err && err.code === 'EADDRINUSE' && attemptsLeft > 0) {
			const next = port + 1;
			console.warn(`Port ${port} is in use, retrying on ${next}...`);
			setTimeout(() => start(next, attemptsLeft - 1), 100);
			return;
		}
		console.error('Failed to start server:', err);
		process.exit(1);
	});
}

start(DEFAULT_PORT);
