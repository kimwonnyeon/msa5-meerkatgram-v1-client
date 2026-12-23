<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import signUpVaildator from '../../utils/validator/domain/user/signUpValidator';
import myAxios from '../../api/myAxios'

const router = useRouter();

const selectedFile = ref(null);
const previewRofile = ref(null);
const signUpForm = ref({
  email : '',
  password : '',
  confirmPassword : '',
  nickname : '',
  profile : '',
});
const errors = ref({
  email : '',
  password : '',
  confirmPassword : '',
  nickname : '',
  profile : '',
});


// ?.(optional chaining) : null 또는 undefined가 있어도 오류가 발생하지 않도록 해주는 문법
const handleChangeProfile = (e) => {
  if(e.target?.files && e.target.files.length > 0){
    selectedFile.value = e.target.files[0];
  }else{
    selectedFile.value = null;
  }
}

const handleSubmit = async () =>{
  // 유효성 검사
  errors.value.email = signUpVaildator.email(signUpForm.value.email);
  errors.value.password = signUpVaildator.password(signUpForm.value.password);
  errors.value.confirmpassword = signUpVaildator.confirmPassword(signUpForm.value.password,signUpForm.value.confirmPassword);
  errors.value.nickname = signUpVaildator.nickname(signUpForm.value.nickname);
  errors.value.profile = signUpVaildator.profile(selectedFile);
  
  // Object.values: 잭체의 겂먼 가져와 배열로 반환하는 매서드
  // some: 루프를 돌려서 특정 조건을 확인하여 조건에 맞는 항목이 하나라도 있으면 ture
  if(Object.values(errors.value).some(val => val)){
    return;
  }

  // API 호출 처리
  try {
    // Form Data 생성
    const formData = new FormData();
    formData.append('file',selectedFile.value);

    // Axios Config 셋팅 
    const config = {
      headers : {
        'Content-Type' : 'multipart/form-data',
      }
    };

    // 파일 업로드 처리
    const response = await myAxios.post('/api/files/users/profiles', formData, config);
    signUpForm.value.profile = response.data.payload.fileUri;
  } catch (error) {
    console.error('프로필업로드API 에러',error);
  }

  // 회원 가입 API 호출
  try {
    await myAxios.post('/api/users/sign-up',signUpForm.value);
    alert('회원가입에 성공했습니다.');

    router.replace('/login');

  } catch (error) {
    console.error('회원가입API 에러',error);
  }
}

// 파일 변경 감시자
watch(selectedFile,() => {
  if(previewRofile.value){
    // 메모리에 저장된 기존 생성된 URL을 해제(메모리 누수 현상 방지)
    URL.revokeObjectURL(previewRofile.value);
  }

  // 파일 객체를 브라우저에서 접근 가능한 임시URL로 변환
  previewRofile.value = selectedFile.value ? URL.createObjectURL(selectedFile.value) : null;

});
</script>

<template>
  <main class="page page-narrow stack">
    <h2 class="hero-logo">Meerkatgram</h2>
    
    <form class="form" novalidate @submit.prevent="handleSubmit">
      <div class="field">
        <label for="email" class="field-label">이메일</label>
        <input class="input" type="email" id="email" placeholder="user@example.com" v-model="signUpForm.email">
        <p class="msg-error" v-if="errors.email">{{ errors.email }}</p>
      </div>
      <div class="field">
        <label for="password" class="field-label">비밀번호</label>
        <input class="input" type="password" id="password" placeholder="비밀번호" v-model="signUpForm.password">
        <p class="msg-error" v-if="errors.password">{{ errors.password }}</p>
      </div>
      <div class="field">
        <label for="confirmPassword" class="field-label">비밀번호 확인</label>
        <input class="input" type="password" id="confirmPassword" placeholder="비밀번호 확인" v-model="signUpForm.confirmPassword">
        <p class="msg-error" v-if="errors.confirmpassword">{{ errors.confirmPassword }}</p>
      </div>
      <div class="field">
        <label for="nickname" class="field-label">닉네임</label>
        <input class="input" type="text" id="nickname" placeholder="닉네임" v-model="signUpForm.nickname">
        <p class="msg-error" v-if="errors.nickname">{{ errors.nickname }}</p>
      </div>
      <div class="field">
        <label for="profile" class="field-label">프로필 이미지</label>
        <input type="file" id="profile" accept="image/*" @change="handleChangeProfile">
        <p class="msg-error" v-if="errors.profile">{{ errors.profile }}</p>
      </div>

      <div class="profile-preview" v-if="selectedFile">
        <img  class="avatar avatar-lg" :src="previewRofile" alt="프로필 이미지 미리보기">
      </div>
      
      <button class="btn btn-block" type="submit" >회원가입</button>
    </form>
    <p class="link-row">이미 계정이 있으신가요? <RouterLink to="/login">로그인</RouterLink></p>
  </main>

</template>

<style scoped>

</style>
