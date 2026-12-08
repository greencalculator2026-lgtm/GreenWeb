export default defineEventHandler(async (event) => {
    const query = getQuery(event)
    return await $fetch('/api/assessments', { baseURL: requireBackendOrigin(event), query })
})
