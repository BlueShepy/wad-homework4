<template>

  <div class="home">

    <section class="posts">
                  <button class="logout-btn" @click="logout">
    Logout
</button>
      <PostItem
        v-for="post in allPosts"
        :key="post.id"
        :post-id="post.id"
      />
      <button class="reset-btn" @click="resetLikes">Reset likes</button>

    </section>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import PostItem from '@/components/PostItem.vue'

export default {
  name: 'HomeView',
  components: { PostItem },
  computed: {
    ...mapGetters(['allPosts'])
  },
  methods: {
    ...mapActions(['resetLikes'])
    
  },
  async logout() {
    try {
        const response = await fetch('http://localhost:3000/logout', {
            method: 'POST',
            credentials: 'include'
        });

        if (response.ok) {
            this.$router.push('/login');
        }

    } catch (error) {
        console.error(error);
        alert("Logout failed!");
    }
}
}


</script>

<style scoped>
.posts {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}
.reset-btn {
  padding: 8px 20px;
  border: none;
  border-radius: 20px;
  background-color: #006D5B;
  color: white;
  font-weight: bold;
  cursor: pointer;
}
.reset-btn:hover {
  background-color:  #004d40;
}

.posts {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    width: 100%;
}


.logout-btn {
    background-color: #006D5B;
    color: white;
    border: none;
    border-radius: 10px;
    padding: 12px 25px;
    font-size: 15px;
    font-weight: bold;
    cursor: pointer;
    display: flex;

    
}

.logout-btn:hover {
    background-color: #004d40;
}

</style>