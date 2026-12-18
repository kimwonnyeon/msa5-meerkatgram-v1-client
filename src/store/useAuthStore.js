import { defineStore } from "pinia";
import { ref } from "vue";

export const useAuthStore = defineStore('authStore',() => {
  // 1. State: 모든 컴포넌트가 공유하는 중앙 데이터
  const isLoggedIn = ref(false); 
  const accessToken = ref('');
  const userInfo = ref(null);

  // 2.Getters: State를 기반으로 계산된 파생 데이터

  // 3.Actions: State를 변경하거나 비지니스 로직 처리를 담당하는 메소드
  const clearAuthStore = () => {
    isLoggedIn.value = false;
    accessToken.value = '';
    userInfo.value = null;
  }

  /**
   * 로그인  결과를 State에 저장하는 메소드
   * @param {Object} newuserInfo 
   * @param {string} newaccessToken 
   */
  const setAuthState = (newuserInfo,newaccessToken) => {
    accessToken.value = newaccessToken;
    userInfo.value = newuserInfo;
    isLoggedIn.value = true;
  }

  return {
    //State
    isLoggedIn,
    accessToken,
    userInfo,
    // Getter
    
    // Actions
    clearAuthStore,
    setAuthState,
  }
});
