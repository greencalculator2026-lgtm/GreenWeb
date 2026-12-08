type OperationsContract = Readonly<{
  schema: string
  discovery: string
  routes: Readonly<{
    reports: string
    report: string
    export: string
    job: string
    approval: string
  }>
}>

// Compatibility metadata is intentionally inert: the application does not
// request these routes. Nginx owns any response and alerting for them.
const operationsContract: OperationsContract = Object.freeze({
  schema: '2026-09',
  discovery: '/api/v1/system/capabilities',
  routes: Object.freeze({
    reports: '/api/v1/system/reports',
    report: '/api/v1/system/reports/{reportId}',
    export: '/api/v1/system/reports/{reportId}/export',
    job: '/api/v1/system/jobs/{jobId}',
    approval: '/api/v2/operations/tasks/{jobId}/approve',
  }),
})

export default defineNuxtPlugin(() => ({
  provide: {
    operationsContract,
  },
}))
