
<template>
  <form @submit.prevent="updatePost">
    <h2>Edit your post</h2>

    <div class="row">
      <label for="body">Caption</label>

      <textarea
        id="body"
        v-model="body"
        required
        placeholder="What's on your mind?"
      ></textarea>
    </div>

    <div class="image-field">
      <label for="image">
        Photo (optional, max 2 MB)
      </label>

      <input
        id="image"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        @change="selectImage"
        :disabled="readingImage"
      />

      <img
        v-if="image"
        :src="image"
        class="preview"
        alt="Post photo preview"
      />

      <button
        v-if="image"
        type="button"
        @click="removeImage"
        :disabled="readingImage"
      >
        Remove photo
      </button>
    </div>

    <div class="buttons">
      <button type="submit" :disabled="readingImage">
        Save changes
      </button>

      <button type="button" @click="deletePost">
        Delete
      </button>
    </div>
  </form>
</template>

<script>
export default {
  name: 'APostView',

  data() {
    return {
      body: '',
      image: null,
      readingImage: false
    };
  },

  computed: {
    postId() {
      return this.$route.params.id;
    }
  },

  mounted() {
    this.fetchPost();
  },

  methods: {
    selectImage(event) {
      const file = event.target.files[0];

      if (!file) return;

      if (
        !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)
        || file.size > 2 * 1024 * 1024
      ) {
        alert('Choose a PNG, JPEG, WEBP or GIF under 2 MB.');
        event.target.value = '';
        return;
      }

      this.readingImage = true;

      const reader = new FileReader();

      reader.onload = () => {
        this.image = reader.result;
        this.readingImage = false;
      };

      reader.onerror = () => {
        this.readingImage = false;
        alert('Could not read photo.');
      };

      reader.readAsDataURL(file);
    },

    removeImage() {
      this.image = null;
      this.$el.querySelector('#image').value = '';
    },

    async fetchPost() {
      try {
        const response = await fetch(
          'http://localhost:3000/posts/' + this.postId,
          {
            credentials: 'include'
          }
        );

        if (response.status === 401) {
          this.$router.push('/login');
          return;
        }

        const data = await response.json();

        if (response.ok) {
          this.body = data.body;
          this.image = data.image || null;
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
        const response = await fetch(
          'http://localhost:3000/posts/' + this.postId,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
              body: this.body,
              image: this.image
            })
          }
        );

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
      if (!window.confirm("Delete this post?")) return;

      try {
        const response = await fetch(
          'http://localhost:3000/posts/' + this.postId,
          {
            method: 'DELETE',
            credentials: 'include'
          }
        );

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
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  width: 90%;
  max-width: 420px;
  margin: 40px auto;
  padding: 30px;
  box-sizing: border-box;
  background-color: #ddd;
  border-radius: 12px;
}

.row {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  width: 100%;
}

.row label {
  padding-top: 12px;
}

textarea {
  flex: 1;
  min-height: 100px;
  min-width: 0;
  padding: 12px;
  box-sizing: border-box;
  border: 1px solid #aaa;
  border-radius: 10px;
  font-size: 15px;
  font-family: inherit;
  resize: vertical;
}

.buttons {
  display: flex;
  gap: 20px;
}

button {
  background-color: #006D5B;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 12px 25px;
  font-size: 15px;
  font-weight: bold;
  font-family: inherit;
  cursor: pointer;
}

button:hover {
  background-color: #004d40;
}

h2 {
  font-size: 21px;
  margin: 0;
  text-align: center;
}

.image-field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.image-field input {
  max-width: 100%;
}

.preview {
  width: 100%;
  max-height: 320px;
  object-fit: contain;
  border-radius: 10px;
}

.image-field button {
  background: #006D5B;
  color: white;
  border: 0;
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
}
</style>
