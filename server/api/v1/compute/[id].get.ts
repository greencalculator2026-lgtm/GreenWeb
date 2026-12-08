// server/api/compute/[id].get.ts
import { getRouterParam } from 'h3'

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id')

    if (!id) {
        throw createError({ statusCode: 400, statusMessage: 'Missing page_uuid' })
    }

    return await $fetch(`http://localhost:8000/api/v1/compute/${id}`)
})
