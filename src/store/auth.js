import { defineStore } from 'pinia'
import { getToken, getClientRoles, getUserProfile, login, logout } from './../lib/keycloak'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    isAuthenticated: false,
    role: null,
    jwtToken: null,
    loading: false,
  }),
  actions: {
    checkUser() {
      this.jwtToken = getToken()
      const profile = getUserProfile()
      if (profile) {
        this.user = profile
        this.isAuthenticated = true
        this.role = getClientRoles('postgrest')
      } else {
        this.user = null
        this.isAuthenticated = false
        this.role = []
      }
    },
    loginUser() {
      login()
    },
    logoutUser() {
      logout()
      this.user = null
      this.isAuthenticated = false
    },
  },
})
