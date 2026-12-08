// server/api/compute.post.ts
import { readBody } from 'h3'

export default defineEventHandler(async (event) => {
    const body = await readBody(event)

    return await $fetch('http://localhost:8000/api/v1/compute', {
        method: 'POST',
        body
    })
})
