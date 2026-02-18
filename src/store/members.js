import { defineStore } from 'pinia'
import { fetchPublicMembers, fetchMembers } from './../lib/service.js'
import { useAuthStore } from './auth'

export const useMembersStore = defineStore('members', {
  state: () => ({
    members: [],
    publicMembers: [],
    loading: false,
    error: null,
  }),

  actions: {
    async loadPublicMembers() {
      try {
        this.publicMembers = await fetchPublicMembers()
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },
    async loadMembers(token) {
      const authStore = useAuthStore()

      this.loading = true
      this.error = null

      try {
        this.members = await fetchMembers(authStore.jwtToken)
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },
  },
})
