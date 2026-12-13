
<template>
  <form @submit.prevent="addPost">
    <b><label>Add Post</label></b>

    <div class="row">
      <label for="body">Body</label>
      <textarea id="body" v-model="body" required placeholder="body"></textarea>
    </div>

    <input type="submit" value="Add" />
  </form>
</template>

<script>
export default {
  name: 'AddPostView',

  data() {
    return { body: '' };
  },

  methods: {
    async addPost() {
      try {
        const response = await fetch('http://localhost:3000/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ body: this.body })
        });

        if (response.ok) {
          this.$router.push('/');
        } else if (response.status === 401) {
          this.$router.push('/login');
        } else {
          const data = await response.json();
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
form {
  display: flex; flex-direction: column; align-items: center; gap: 15px;
  width: 90%; max-width: 420px; margin: 40px auto; padding: 30px; box-sizing: border-box;
  background-color: #ddd; border-radius: 12px;
}
.row { display: flex; align-items: flex-start; gap: 15px; width: 100%; }
.row label { padding-top: 12px; }
textarea {
  flex: 1; min-height: 100px; padding: 12px; box-sizing: border-box;
  border: 1px solid #aaa; border-radius: 10px; font-size: 15px; font-family: inherit; resize: vertical;
}
input[type="submit"] {
  background-color: #006D5B; color: white; border: none; border-radius: 10px;
  padding: 12px 25px; font-size: 15px; font-weight: bold; font-family: inherit; cursor: pointer;
}
input[type="submit"]:hover { background-color: #004d40; }
</style>
