export default defineEventHandler(async () => {
    return await $fetch('http://localhost:8000/api/v1/recaptcha-config')
})
