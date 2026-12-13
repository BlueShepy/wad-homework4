import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import ContactsView from '../views/ContactsView.vue'


const routes = [
{
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { requiresAuth: true }
},
  {
    path: '/signup',
    name: 'signup',
    component: () => import('../views/SignupView.vue')
  },

  {
    path: '/contacts',
    name: 'contacts',
    component: ContactsView
},

    {
    path: '/login',
    name: 'login',
    component: LoginView
},

  {
    path: '/addpost',
    name: 'addpost',
    component: () => import('../views/AddPostView.vue'),
    meta: { requiresAuth: true }
},

  {
    path: '/post/:id',
    name: 'apost',
    component: () => import('../views/APostView.vue'),
    meta: { requiresAuth: true }
}

]

const router = createRouter({
    history: createWebHashHistory(process.env.BASE_URL),
    routes
})

// Check authentication before accessing protected pages
router.beforeEach(async (to) => {
    if (to.meta.requiresAuth) {
        try {
            const response = await fetch('http://localhost:3000/auth', {
                credentials: 'include'
            });

            if (!response.ok) {
                return '/login';
            }

        } catch (error) {
            console.error(error);
            return '/login';
        }
    }

    return true;
});

export default router
