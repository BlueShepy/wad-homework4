
<template>
  <div class="home">

    <section class="posts">
      <p v-if="posts.length === 0" class="empty">
        No posts yet. Be the first to share something!
      </p>

      <router-link
        v-for="post in posts"
        :key="post.id"
        :to="'/post/' + post.id"
        class="post"
      >
        <div class="post-date">
          {{ formatDate(post.date) }}
        </div>

        <p class="post-body">{{ post.body }}</p>

        <img
          v-if="post.image"
          :src="post.image"
          class="post-image"
          alt="Post photo"
        />
      </router-link>
    </section>

    <div class="bottom-buttons">
      <button class="btn" @click="$router.push('/addpost')">
        Add post
      </button>

      <button class="btn" @click="deleteAll">
        Delete all
      </button>
    </div>

  </div>
</template>

<script>
export default {
  name: 'HomeView',

  data() {
    return {
      posts: []
    };
  },

  mounted() {
    this.fetchPosts();
  },

  methods: {
    async fetchPosts() {
      try {
        const response = await fetch(
          'http://localhost:3000/posts',
          {
            credentials: 'include'
          }
        );

        if (response.status === 401) {
          this.$router.push('/login');
          return;
        }

        if (!response.ok) {
          throw new Error("Could not load posts");
        }

        this.posts = await response.json();

      } catch (error) {
        console.error(error);
        alert("Could not load posts!");
      }
    },

    async deleteAll() {
      if (!window.confirm(
        "Delete all posts? This cannot be undone."
      )) return;

      try {
        const response = await fetch(
          'http://localhost:3000/posts',
          {
            method: 'DELETE',
            credentials: 'include'
          }
        );

        if (response.ok) {
          this.posts = [];
        } else {
          alert("Could not delete posts!");
        }

      } catch (error) {
        console.error(error);
        alert("Could not delete posts!");
      }
    },

    async logout() {
      try {
        const response = await fetch(
          'http://localhost:3000/logout',
          {
            method: 'POST',
            credentials: 'include'
          }
        );

        if (response.ok) {
          this.$router.push('/login');
        } else {
          alert("Logout failed!");
        }

      } catch (error) {
        console.error(error);
        alert("Logout failed!");
      }
    },

    formatDate(date) {
      return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }
  }
};
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 30px 0;
}

.posts {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  width: 90%;
  max-width: 500px;
}

.post {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 15px;
  background-color: #ddd;
  border-radius: 10px;
  color: black;
  text-decoration: none;
  text-align: left;
}

.post:hover {
  background-color: #ccc;
}

.post-date {
  text-align: right;
  font-size: 14px;
}

.post-body {
  margin: 15px 0 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.post-image {
  display: block;
  width: 100%;
  max-height: 500px;
  object-fit: contain;
  margin-top: 12px;
  border-radius: 8px;
}

.empty {
  color: #666;
}

.bottom-buttons {
  display: flex;
  justify-content: space-between;
  width: 90%;
  max-width: 500px;
}

.btn {
  background-color: #006D5B;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 25px;
  font-size: 15px;
  font-weight: bold;
  font-family: inherit;
  cursor: pointer;
}

.btn:hover {
  background-color: #004d40;
}
</style>
