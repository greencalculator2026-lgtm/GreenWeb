export default defineNuxtRouteMiddleware((to) => {
    const token = useCookie('auth_token');

    if (to.path.startsWith('/admin') && to.path !== '/admin/login') {

        // if (!token) {
        //     return navigateTo('/admin/login')
        // }
    }
})
