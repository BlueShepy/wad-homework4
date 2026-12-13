<template>
  <header class="site-header">

    <!-- Left side -->
    <nav class="header-left">
      <router-link to="/">Home</router-link>
      <router-link to="/contacts">Contacts</router-link>
    </nav>

    <!-- Middle -->
    <h1>THE NEW GRAM</h1>

    <!-- Right side -->
    <nav class="header-right">

      <!-- Logged out -->
      <template v-if="!userEmail">
        <router-link to="/signup">Sign up</router-link>

        <router-link to="/login" class="auth-btn">
          Login
        </router-link>
      </template>

      <!-- Logged in -->
      <template v-else>
        <div class="profile">

          <svg class="profile-icon"
               viewBox="0 0 24 24"
               fill="currentColor">
            <circle cx="12" cy="7" r="4"/>
            <path d="M4 22v-3a8 8 0 0 1 16 0v3z"/>
          </svg>

          <span>{{ userEmail }}</span>

        </div>

        <button class="auth-btn" @click="logout">
          Logout
        </button>
      </template>

    </nav>
  </header>
</template>


<script>
export default {
  name: 'AppHeader',

  data() {
    return {
      userEmail: ''
    };
  },

  watch: {
    '$route.fullPath': {
      immediate: true,
      handler() {
        this.checkAuth();
      }
    }
  },

  methods: {
    async checkAuth() {
      try {
        const response = await fetch(
          'http://localhost:3000/auth', {
            credentials: 'include',
            cache: 'no-store'
          }
        );

        if (response.ok) {
          const data = await response.json();
          this.userEmail = data.email;
        } else {
          this.userEmail = '';
        }

      } catch (error) {
        console.error(error);
        this.userEmail = '';
      }
    },

    async logout() {
      try {
        const response = await fetch(
          'http://localhost:3000/logout', {
            method: 'POST',
            credentials: 'include'
          }
        );

        if (response.ok) {
          this.userEmail = '';
          this.$router.replace('/login');
        } else {
          alert("Logout failed!");
        }

      } catch (error) {
        console.error(error);
        alert("Logout failed!");
      }
    }
  }
};


</script>

<style scoped>

nav {
    align-items: center;
    flex-wrap: wrap;
}

.profile {
    display: flex;
    align-items: center;
    gap: 10px;

    background-color: rgba(0, 109, 91, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 10px;
    padding: 10px 15px;

    font-size: 15px;
}

.profile-icon {
    width: 24px;
    height: 24px;
    color: white;
}

.auth-btn {
    background-color: #006D5B;
    color: white;
    border: none;
    border-radius: 10px;
    padding: 12px 20px;
    font-size: 15px;
    font-family: inherit;
    font-weight: bold;
    cursor: pointer;
    text-decoration: none;
}

nav a.auth-btn {
    font-size: 15px;
    font-weight: bold;
}

.auth-btn:hover {
    background-color: #004d40;
    text-decoration: none;
}


nav a {
    font-size: 20px;
    font-weight: normal;
}

.site-header {
    background-color: #263449;
    color: white;
    padding: 30px;

    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;

    font-family: "Trebuchet MS", sans-serif;
}

.header-left {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 25px;
}

.header-right {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 25px;
}

h1 {
    margin: 0;
    font-size: 36px;
    text-align: center;
    white-space: nowrap;
}

nav {
  display: flex;
  gap: 25px;
}

a {
  color: white;
  text-decoration: none;
}

a:hover,
a.router-link-exact-active {
  text-decoration: underline;
}
</style>