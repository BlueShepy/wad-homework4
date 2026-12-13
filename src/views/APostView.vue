
<template>
  <form @submit.prevent="updatePost">
    <b><label>A Post</label></b>

    <div class="row">
      <label for="body">Body</label>
      <textarea id="body" v-model="body" required placeholder="body"></textarea>
    </div>

    <div class="buttons">
      <button type="submit">Update</button>
      <button type="button" @click="deletePost">Delete</button>
    </div>
  </form>
</template>

<script>
export default {
  name: 'APostView',

  data() {
    return { body: '' };
  },

  computed: {
    // id from the URL, e.g. /post/5
    postId() {
      return this.$route.params.id;
    }
  },

  mounted() {
    this.fetchPost();
  },

  methods: {
    async fetchPost() {
      try {
        const response = await fetch('http://localhost:3000/posts/' + this.postId, {
          credentials: 'include'
        });
        if (response.status === 401) {
          this.$router.push('/login');
          return;
        }
        const data = await response.json();
        if (response.ok) {
          this.body = data.body;
        } else {
          alert(data.message);
          this.$router.push('/');
        }
      } catch (error) {
        console.error(error);
        alert("Could not connect to the server!");
      }
    },

    async updatePost() {
      try {
        const response = await fetch('http://localhost:3000/posts/' + this.postId, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ body: this.body })
        });
        if (response.ok) {
          this.$router.push('/');
        } else {
          const data = await response.json();
          alert(data.message);
        }
      } catch (error) {
        console.error(error);
        alert("Could not connect to the server!");
      }
    },

    async deletePost() {
      try {
        const response = await fetch('http://localhost:3000/posts/' + this.postId, {
          method: 'DELETE',
          credentials: 'include'
        });
        if (response.ok) {
          this.$router.push('/');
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
.buttons { display: flex; gap: 20px; }
button {
  background-color: #006D5B; color: white; border: none; border-radius: 10px;
  padding: 12px 25px; font-size: 15px; font-weight: bold; font-family: inherit; cursor: pointer;
}
button:hover { background-color: #004d40; }
</style>
