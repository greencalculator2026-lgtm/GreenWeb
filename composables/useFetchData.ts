import { computed, unref } from 'vue'

export const useFetchData = (
    table: string,
    queryParams: Record<string, string | number | boolean> = {},
    pathParams: string | number | null = null) => {

    const API_MAP: Record<string, string> = {
        getGuidelines: "assessments", // 對應 server/api/guidelines.get.ts
    }

    const tablePath = API_MAP[table]

    // 把 URL 做成 computed，才能自動響應 reactive 的 queryParams
    const url = computed(() => {
        const resolvedParams = unref(queryParams)
        const queryString = new URLSearchParams(
            Object.entries(resolvedParams).map(([key, value]) => [key, String(value)])
        ).toString()
        const finalPath = pathParams ? `${tablePath}/${pathParams}` : tablePath

        return `/api/${finalPath}${queryString ? `?${queryString}` : ""}`
    })

    const { data, status, error, refresh } = useFetch<Record<string, any>>(url)

    return { data, status, error, refresh }
}