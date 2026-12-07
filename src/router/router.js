import { createRouter, createWebHashHistory, createWebHistory } from "vue-router";
import CustomError from "../pages/errors/CustomError.vue";
import PostIndex from "../pages/posts/PostIndex.vue";

// 라우팅을 정의하는 배열
const routes=[
  {
    path: "/",
    redirect: "/posts", //`path`로 설정된 경로로 이동할 때, `redirect`에 설정된 경로로 재연결 시켜주는 속성
  },
  {
    path: '/posts', //라우팅 경로 설정
    component: PostIndex,//해당 경로로 이동할 때 렌더링될 컴포넌트 지정
  },
  {
    path: '/errors',
    component:CustomError,
  }
];

// 라우터 인스턴스 생성
const router = createRouter({
  history: createWebHistory(),
  routes,//routes: routes 속성명과변수명이 같으면 생략가능
});

export default router;
