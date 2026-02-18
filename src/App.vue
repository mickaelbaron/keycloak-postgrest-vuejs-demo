<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from './store/auth'
import { useMembersStore } from './store/members'

const authStore = useAuthStore()
const memberStore = useMembersStore()

onMounted(() => {
  authStore.checkUser()
  memberStore.loadPublicMembers()

  if (authStore.isAuthenticated) {
    memberStore.loadMembers()
  }
})

const copyToken = async () => {
  if (!authStore.jwtToken) return

  try {
    await navigator.clipboard.writeText(authStore.jwtToken)
    alert('JWT Token copied to the clipboard')
  } catch (err) {
    console.error('Copy error:', err)
  }
}
</script>

<template>
  <h1>Demo Keycloak + Vue + Pinia + PostgREST</h1>

  <div v-if="authStore.isAuthenticated">
    <p>Bonjour {{ authStore.user.preferred_username }} !</p>
    <p>Email : {{ authStore.user.email }}</p>
    <p>{{ authStore.role }}</p>
    <button @click="authStore.logoutUser">Log out</button>
  </div>

  <div v-else>
    <p>You are not logged in.</p>
    <button @click="authStore.loginUser">Log in</button>
  </div>

  <div>
    <textarea
      class="jwt-textarea"
      rows="2"
      readonly
      :value="authStore.jwtToken ? authStore.jwtToken : 'No JWT Token'"
    ></textarea>

    <button class="copy-button" @click="copyToken" :disabled="!authStore.jwtToken">
      Copy the JWT Token
    </button>
  </div>
  <hr />

  <p>Public data</p>

  <tr v-for="member in memberStore.publicMembers" :key="member.username">
    <td>{{ member.username }}</td>
    <td>{{ member.first_name }}</td>
    <td>{{ member.family_name }}</td>
    <td>{{ member.email }}</td>
  </tr>

  <hr />

  <p>Authenticated data</p>

  <tr v-for="member in memberStore.members" :key="member.username">
    <td>{{ member.username }}</td>
    <td>{{ member.first_name }}</td>
    <td>{{ member.family_name }}</td>
    <td>{{ member.email }}</td>
    <td>{{ member.age }}</td>
  </tr>
</template>

<style scoped>
.jwt-textarea {
  width: 100%;
  min-height: 150px;
  margin-top: 10px;
  margin-bottom: 10px;
  padding: 10px;
  box-sizing: border-box; /* important */
  font-family: monospace;
  resize: vertical;
  background-color: #f5f5f5;
  border: 1px solid #ccc;
  border-radius: 4px;
  word-break: break-all;
}
</style>
