<template>
  <n-config-provider :theme-overrides="themeOverrides" class="h-full">
    <n-message-provider class="h-full">
      <router-view />

      <n-modal v-model:show="showSettings">
        <n-card
          style="width: 600px;"
          title="系统设置"
          :bordered="true"
          size="huge"
          role="dialog"
          aria-modal="true"
        >
          <n-form label-placement="top">
            <n-form-item label="DashScope API Key">
              <n-input
                v-model:value="apiKeyInput"
                type="password"
                show-password-on="click"
                placeholder="sk-..."
                class="bg-[#f0f4f9]"
              />
              <template #feedback>
                <span class="text-gray-500">优先使用此 Key，未设置则使用环境变量。</span>
                <a href="https://bailian.console.aliyun.com/?apiKey=1" target="_blank" class="text-[#0b57d0] ml-2">获取 Key</a>
              </template>
            </n-form-item>
          </n-form>
          <template #footer>
            <div class="flex justify-end gap-3">
              <n-button @click="showSettings = false">取消</n-button>
              <n-button type="primary" @click="saveSettings" color="#0b57d0">保存</n-button>
            </div>
          </template>
        </n-card>
      </n-modal>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  NConfigProvider,
  NMessageProvider,
  NButton,
  NModal,
  NCard,
  NForm,
  NFormItem,
  NInput,
  GlobalThemeOverrides
} from 'naive-ui'
import { useSettingsStore } from './store/settings'

const showSettings = ref(false)
const settingsStore = useSettingsStore()
const apiKeyInput = ref(settingsStore.apiKey)

const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#0b57d0',
    primaryColorHover: '#0b57d0',
    primaryColorPressed: '#0842a0',
    bodyColor: '#ffffff',
    cardColor: '#ffffff',
    modalColor: '#ffffff',
    textColorBase: '#1f1f1f',
  },
  Layout: {
    siderColor: '#f0f4f9',
    color: '#ffffff'
  },
  Menu: {
    itemColorActive: '#d3e3fd',
    itemColorHover: '#e9eef6',
    itemTextColor: '#444746',
    itemTextColorActive: '#0b57d0',
    itemIconColor: '#444746',
    itemIconColorActive: '#0b57d0',
  }
}

const saveSettings = () => {
  settingsStore.setApiKey(apiKeyInput.value)
  showSettings.value = false
}

watch(() => showSettings.value, (val) => {
  if (val) {
    apiKeyInput.value = settingsStore.apiKey
  }
})
</script>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
  background-color: #ffffff;
}
</style>
