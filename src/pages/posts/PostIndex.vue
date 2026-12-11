<script setup>
import { onBeforeMount, ref } from 'vue';
import { RouterLink } from 'vue-router';
import myAxios from '../../api/myAxios';
import loadFailedImg from '../../assets/common/load-failed.png'

const posts = ref([]);
const nextPage = ref(0);
const hasNext = ref(true);

const getpagination = async() => {
  try{
    const params ={
      page : nextPage.value,
    };

    const response = await myAxios.get('/api/posts',{params});
    posts.value.push(...response.data.payload.posts);
    nextPage.value = response.data.payload.page + 1;
    hasNext.value = response.data.payload.hasnext;
    
    console.log(response);
  
  }catch(error){
    console.log(error);
    
  }
};

const handleImageLoadError = (e)  => {
  e.target.onError = null;// 대체 이미지도 실패할 경우 무한루프 방지 처리
  e.target.src = loadFailedImg;//대체 이미지 삽입
} 

// ----------------------
//라이프 사이클 훅스
//-----------------------
onBeforeMount(getpagination);
</script>

<template>
  <main class="page">
    <div class="post-grid">
      <div v-for="post in posts" :key="post.id">
        <RouterLink class="post-thumb" :to="`/posts/${post.id}`">
          <img :src="post.image || loadFailedImg " alt="게시글 리스트" @error="handleImageLoadError">
        </RouterLink>
      </div>
    </div>

    <div class="more">
      <button
      v-if="hasNext" 
      class="btn btn-outline" 
      @click="getpagination()">더 보기</button>      
    </div>
  </main>
</template>

<style scoped>
.post-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-2);
}
.post-thumb {
  display: block;
  aspect-ratio: 1 / 1;
  border-radius: var(--radius);
  overflow: hidden;
  text-decoration: none;
}
.post-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: var(--color-surface);
}
.more {
  display: flex;
  justify-content: center;
  margin-top: var(--space-5);
}

/* 화면 폭 768px 이상 */
@media (min-width: 768px) {
  .post-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-3);
  }
}
</style>
