<script setup>
import Header from './components/Header.vue'
import router from './router/router.js';
</script>

<template>
<Header/>
<router-view /> <!--vue-router에서 설정한 컴포넌트 출력하는 위치-->
</template>
