import type { H3Event } from 'h3'

export function requireBackendOrigin(event: H3Event): string {
    const { backendOrigin } = useRuntimeConfig(event)
    if (!backendOrigin) {
        throw createError({
            statusCode: 503,
            statusMessage: 'Backend API is not configured',
        })
    }
    return backendOrigin
}
