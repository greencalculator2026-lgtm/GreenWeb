export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id') // 回傳 string | undefined
    if (!id) {
        throw createError({ statusCode: 400, statusMessage: "Missing id parameter" })
    }

    return await $fetch(`/api/assessments/${encodeURIComponent(id)}`, { baseURL: requireBackendOrigin(event) })
})
