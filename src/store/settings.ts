import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
  const apiKey = ref(localStorage.getItem('DASHSCOPE_API_KEY') || '')
  
  const setApiKey = (key: string) => {
    apiKey.value = key
    localStorage.setItem('DASHSCOPE_API_KEY', key)
  }

  return {
    apiKey,
    setApiKey
  }
})
