import { defineStore } from "pinia";
import { ref } from "vue";

export const useUserStore = defineStore("user", () => {
  const accessToken = ref(localStorage.getItem("access_token") || "");

  function setAccessToken(token) {
    accessToken.value = token || "";
    if (token) {
      localStorage.setItem("access_token", token);
    } else {
      localStorage.removeItem("access_token");
    }
  }

  function logout() {
    setAccessToken("");
  }

  return { accessToken, setAccessToken, logout };
});

