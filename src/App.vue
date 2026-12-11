<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

onMounted(async () => {
  if (store.state.user.token) {
    try {
      await store.dispatch('user/getInfo')
      await store.dispatch('user/loadPermissions')
    } catch (error) {
      store.dispatch('user/logout')
    }
  }
})
</script>

<style>
#app {
  height: 100%;
}
</style>
