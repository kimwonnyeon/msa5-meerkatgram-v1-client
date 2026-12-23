<script setup>
import { ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import signUpValidator from '../../utils/validator/domain/user/signUpValidator';
import myAxios from '../../api/myAxios';

const router = useRouter();

const selectedFile = ref(null);
const previewProfile = ref(null)

const signUpForm = ref({
  email: '',
  password: '',
  confirmPassword:'',
  nickname:'',
  profile:'', // 백앤드에서 받아올 도메인 주수로 추후에 세팅할 예정임.
});
const errors = ref({
  email: '',
  password: '',
  confirmPassword:'',
  nickname:'',
  profile:'',
});

const handleChangeProfile = (event) => {
  // ?. : 옵셔널 체이닝(optional chaining) = 타켓이 있는 경우에만 .뒤에 경로로 접근을 해라, 없다면 접근 X, null로 표기. 자바스크립트에 null = false
  if(event.target?.files && event.target.files.length > 0){
    selectedFile.value = event.target.files[0]; // 파일 input 태그는 기본이 file list 객체 형태(즉, 배열 형태)로 전송됨. 파일을 여러개를 보낼 수 도 있기에, [0] 배열의 첫번째 것을 불러오는 것임.
  } else {
    selectedFile.value = null;
  }
}
const handleSubmit = async () =>{
  // 유효성 검사
  errors.value.email = signUpValidator.email(signUpForm.value.email);
  errors.value.password = signUpValidator.password(signUpForm.value.password);
  errors.value.confirmPassword = signUpValidator.confirmPassword(signUpForm.value.password, signUpForm.value.confirmPassword);
  errors.value.nickname = signUpValidator.nickname(signUpForm.value.nickname);
  errors.value.profile = signUpValidator.profile(selectedFile.value);
// object.values라는 매소드는 객체의 값만 가져와서 배열 형태[1,2,3,4...]으로 만드는 기능을 가지고 있음.
// some 매소드 : 루프를 돌리면서 특정 조건을 체크를 해서 조건에 맞는 항목이 하나라도 있으면 true.
  if(Object.values(errors.value).some(val => val)){
    return;
  }
  // errors가 하나도 없을 때, API 호출 처리 속행
  // ―――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――
  try {
    // Form Data 생성과 Axios Config 셋팅을 하는 이유
    // why? myAxios의 설정을 기본적으로 제이슨으로 해두었는데, minIO는 아니기 때문에 멀티파트 형식으로 변환 작업이 필요함.
    // Form Data 생성
    const formData = new FormData();
    // append(key, value)
    formData.append('file', selectedFile.value)

    // Axios Config 셋팅 / config는 엑시오스에서 요구하는 형태가 있음
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    };
  // ―――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――
    // 파일 업로드 처리
    const response = await myAxios.post('/api/files/users/profiles', formData, config);
    signUpForm.value.profile = response.data.payload.fileUri;
  } catch (error) {
    console.error('프로필 업로드 API 에러', error);
  }
  // ―――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――――
  // 회원 가입 API 호출
  try {
    await myAxios.post('/api/users/sign-up',signUpForm.value);
    alert('회원 가입에 성공했습니다.');
    router.replace('/login');
  } catch (error) {
    console.error('회원가입 API 에러', error)
  }
}

// 파일 변경 감시자
// selectedFile이 변경되면 ,뒤에 작업을 수행하라는 의미임
watch(selectedFile, () => {
  if(previewProfile.value){
    // 메모리에 저장된 기존에 생성된 URL을 해제하는 작업(메모리 누수 현상 방지)
    URL.revokeObjectURL(previewProfile.value);
  }
  // 파일 객체를 브라우저에서 접근 가느안 임시 URL로 변환
  previewProfile.value = selectedFile.value ? URL.createObjectURL(selectedFile.value) : null;
});
</script>

<template>
  <main class="page page-narrow stack">
    <h2 class="hero-logo">Meerkatgram</h2>
    <form class="form" novalidate @submit.prevent="handleSubmit">
      <div class="field">
        <label for="email" class="field-label">이메일</label>
        <input type="email" id="email" class="input" placeholder="user@example.com" v-model="signUpForm.email">
        <p class="msg-error" v-if="errors.email">{{ errors.email }}</p>
      </div>
      <div class="field">
        <label for="password" class="field-label">비밀번호</label>
        <input type="password" id="password" class="input" placeholder="비밀번호를 입력하세요." v-model="signUpForm.password">
        <p class="msg-error" v-if="errors.password">{{ errors.password }}</p>
      </div>
      <div class="field">
        <label for="confirmPassword" class="field-label">비밀번호 확인</label>
        <input type="password" id="confirmPassword" class="input" placeholder="비밀번호와 동일한 값을 입력하세요." v-model="signUpForm.confirmPassword">
        <p class="msg-error" v-if="errors.confirmPassword">{{ errors.confirmPassword }}</p>
      </div>
       <div class="field">
        <label for="input" class="field-label">닉네임</label>
        <input type="text" id="nickname" class="input" placeholder="사용하고 싶으신 닉네임을 입력하세요." v-model="signUpForm.nickname">
        <p class="msg-error" v-if="errors.nickname">{{ errors.nickname }}</p>
      </div>
       <div class="field">
        <label for="profile" class="field-label">프로필 이미지</label>
        <!-- accept에서 특정 이미지 확장자만 보여주게 설정하고 싶을 때는 "image/jpeg, image/png"이런 식으로 추가 가능 -->
        <input type="file" id="profile" accept="image/*" @change="handleChangeProfile">
        <p class="msg-error" v-if="errors.profile">{{ errors.profile }}</p>
      </div>
      <div class="profile-preview" v-if="selectedFile">
        <img :src="previewProfile" alt="프로필 이미지 미리보기" class="avatar avatar-lg">
      </div>

      <button class="btn btn-block" type="submit">회원가입</button>
    </form>
    <p class="link-row">이미 계정이 있으신가요? <RouterLink to="/login">로그인</RouterLink></p>
  </main>
</template>
