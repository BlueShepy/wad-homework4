<template>
  <div class="home">
    <h1>Welcome to The NEW GRAM</h1>
  </div>

  <form @submit.prevent="submitForm">
    <b><label>Log in to The NEW GRAM</label></b>

    <input
      type="email"
      v-model="email"
      required
      placeholder="Enter your email"
    />

    <br>

    <input
      type="password"
      v-model="password"
      required
      placeholder="Enter your password"
    />

    <input type="submit" value="Log In" />

    <p>Don't have an account?</p>

    <router-link to="/signup">
      Sign Up
    </router-link>

  </form>
</template>

<script>
export default {
  name: 'LoginView',

  data() {
    return {
      email: '',
      password: ''
    };
  },

  methods: {
    async submitForm() {
      try {
        const response = await fetch('http://localhost:3000/login', {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          credentials: 'include',

          body: JSON.stringify({
            email: this.email,
            password: this.password
          })
        });

        const data = await response.json();

        if (response.ok) {
          alert("Login successful!");
          this.$router.push('/');
        } else {
          alert(data.message);
        }

      } catch (error) {
        console.error(error);
        alert("Could not connect to the server!");
      }
    }
  }
};
</script>

<style scoped>
main {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 40vh;
  margin-top: 40px;
  flex: 1;
}

.home {
  text-align: center;
}

.home h1 {
  margin-top: 30px;
}

.posts {
  margin-top: 30px;
}


form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;

  width: 90%;
  max-width: 420px;
  margin: 20px auto;
  padding: 30px;
  box-sizing: border-box;

  background-color: #ddd;
  border-radius: 12px;
}

form textarea,
form input[type="email"],
form input[type="password"] {
  width: 100%;
  padding: 12px;
  box-sizing: border-box;

  border: 1px solid #aaa;
  border-radius: 10px;
  background-color: white;

  font-size: 15px;
  font-family: inherit;
  outline: none;
  transition: 0.2s;
}

form textarea:focus,
form input[type="email"]:focus,
form input[type="password"]:focus {
  border-color: #006D5B;
  box-shadow: 0 0 0 3px rgba(0, 109, 91, 0.15);
}


form textarea {
  min-height: 150px;
  resize: vertical;
}

form input[type="submit"] {
  background-color: #006D5B;
  color: white;
  border: none;
  border-radius: 10px;

  padding: 12px 25px;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
  transition: 0.2s;
}

form input[type="submit"]:hover {
  background-color: #004d40;
}

.password-errors {
  width: 100%;
  padding: 12px;
  box-sizing: border-box;

  background-color: #ffe6e6;
  border: 1px solid #ff9999;
  border-radius: 10px;

  color: #b00020;
  font-size: 13px;
  text-align: left;
}

.password-errors p {
  margin: 0 0 8px;
  font-weight: bold;
}

.password-errors ul {
  margin: 0;
  padding-left: 20px;
}

.password-errors li {
  margin-bottom: 5px;
}

.password-valid {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;

  background-color: #d4edda;
  color: #155724;
  border-radius: 10px;

  text-align: center;
  font-size: 14px;
  font-weight: bold;
}

/* forgor */
.forgot-password {
  color: rgb(24, 112, 245);
  cursor: pointer;
  font-size: 14px;
}

.forgot-password:hover {
  text-decoration: underline;
}
</style>
