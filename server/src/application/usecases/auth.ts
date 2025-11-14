import { Ports } from "../ports/repositories";

export function login(ports: Ports, role: 'athlete' | 'coach' | 'parent') {
	const user = ports.users.getUserByRole(role)
    if (!user) throw new Error('invalid role')
    return { token: `mock.${role}.${user.id}`, user }
}

export function me(ports: Ports, token?: string) {
    if (!token || !token.startsWith('mock.')) return null
    const [, role, userId] = token.split('.')
	const user = ports.users.findByIdAndRole(userId, role as any)
    if (!user) return null
    return { user }
}

export function logout() {
    return { ok: true }
}
