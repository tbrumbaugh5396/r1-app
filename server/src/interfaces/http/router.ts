/**
 * HTTP Router (Interface Layer)
 * - Defines REST endpoints
 * - Translates HTTP to application use cases
 * - Injects infrastructure via Ports (adapters wired in makeMockPorts)
 * No domain logic is implemented here.
 */
import { Router } from "express";
import { makeMockPorts } from "../../infrastructure/db/mockAdapters";
import { getAthleteById } from "../../application/usecases/getAthlete";
import { getForecastForAthlete } from "../../application/usecases/getForecast";
import { getTeamDistribution } from "../../application/usecases/getTeamDistribution";
import { getMessages } from "../../application/usecases/getMessages";
import { postMessage } from "../../application/usecases/postMessage";
import { getWaterToday } from "../../application/usecases/getWater";
import { postWaterLog } from "../../application/usecases/postWaterLog";
import { setWaterGoal } from "../../application/usecases/setWaterGoal";
import { login, logout, me } from "../../application/usecases/auth";
import { listAthletes } from "../../application/usecases/listAthletes";
import { listTeams } from "../../application/usecases/listTeams";
import { listTeamAthletes } from "../../application/usecases/listTeamAthletes";
import { getWaterGoal } from "../../application/usecases/getWaterGoal";
import { getProfile } from "../../application/usecases/getProfile";
import { upsertProfile } from "../../application/usecases/upsertProfile";

export function buildRouter() {
    const router = Router();
	const ports = makeMockPorts();

    router.get("/health", (_req, res) => res.json({ ok: true }));

    // Auth
    router.post('/auth/login', (req, res) => {
        const { role } = req.body || {}
        if (!role) return res.status(400).json({ error: 'role required' })
        try {
			const out = login(ports, role)
            res.json(out)
        } catch (e: any) {
            res.status(400).json({ error: e.message })
        }
    })

    router.get('/auth/me', (req, res) => {
        const token = (req.headers.authorization || '').replace('Bearer ', '')
		const out = me(ports, token)
        if (!out) return res.status(401).json({ error: 'unauthorized' })
        res.json(out)
    })

    router.post('/auth/logout', (_req, res) => res.json(logout()))

    router.get("/athletes", (_req, res) => {
		res.json(listAthletes(ports));
    });

    router.get("/athletes/:id", (req, res) => {
		const a = getAthleteById(ports, req.params.id);
        if (!a) return res.status(404).json({ error: "Not found" });
        res.json(a);
    });

    router.get("/athletes/:id/water-goal", (req, res) => {
		res.json(getWaterGoal(ports, req.params.id));
    });

    router.post("/athletes/:id/water-goal", (req, res) => {
        const { goalMl } = req.body || {};
        if (!goalMl || typeof goalMl !== "number") return res.status(400).json({ error: "goalMl number required" });
		const result = setWaterGoal(ports, req.params.id, goalMl);
        res.status(200).json(result);
    });

    router.get("/teams", (_req, res) => {
		res.json(listTeams(ports));
    });

    router.get("/teams/:teamId/athletes", (req, res) => {
		res.json(listTeamAthletes(ports, req.params.teamId));
    });

    router.get("/teams/:teamId/distribution", (req, res) => {
        const category = (req.query.category as string) as any;
		res.json({ distribution: getTeamDistribution(ports, req.params.teamId, category || 'overall') });
    });

    router.get("/forecast/:athleteId", (req, res) => {
        const category = (req.query.category as string) as any;
		res.json({ points: getForecastForAthlete(ports, req.params.athleteId, category || 'overall') });
    });

    router.get("/messages", (req, res) => {
        const athleteId = req.query.athleteId as string | undefined;
		res.json(getMessages(ports, { athleteId }));
    });

    router.post("/messages", (req, res) => {
        const { from, to, text } = req.body || {};
        if (!from || !to || !text) return res.status(400).json({ error: "from,to,text required" });
		const msg = postMessage(ports, { from, to, text });
        res.status(201).json(msg);
    });

    router.get("/water/:athleteId", (req, res) => {
        const goalMl = req.query.goalMl ? Number(req.query.goalMl) : undefined;
		res.json(getWaterToday(ports, req.params.athleteId, goalMl));
    });

    router.post("/water/:athleteId/log", (req, res) => {
        const { amountMl } = req.body || {};
        if (!amountMl || typeof amountMl !== "number") return res.status(400).json({ error: "amountMl number required" });
		const log = postWaterLog(ports, req.params.athleteId, amountMl);
        res.status(201).json(log);
    });

    // Profiles
    router.get('/profiles/:athleteId', (req, res) => {
		const p = getProfile(ports, req.params.athleteId)
        if (!p) return res.json({ athleteId: req.params.athleteId, username: '', email: '' })
        res.json(p)
    })

    router.post('/profiles/:athleteId', (req, res) => {
        const { username, email, photoDataUrl, mascotUrl } = req.body || {}
        if (typeof username !== 'string' || typeof email !== 'string') {
            return res.status(400).json({ error: 'username and email required' })
        }
		const saved = upsertProfile(ports, { athleteId: req.params.athleteId, username, email, photoDataUrl, mascotUrl })
        res.json(saved)
    })

    return router;
}
