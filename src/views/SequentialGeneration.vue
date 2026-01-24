<template>
  <div class="h-full relative bg-black text-white overflow-y-auto font-sans selection:bg-white/20">
    
    <!-- Page Switcher -->
    <div class="absolute top-8 left-0 right-0 z-50 flex justify-center px-4 pointer-events-auto">
      <div class="bg-white/40 backdrop-blur-2xl border border-white/40 rounded-[2rem] p-2 shadow-2xl shadow-black/5 flex items-center gap-2 transition-all hover:bg-white/60">
        <router-link 
          to="/i2v" 
          class="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2"
          :class="$route.path === '/i2v' ? 'bg-white text-black' : 'text-white/80 hover:text-white'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          <span>图像到视频</span>
        </router-link>
        <router-link 
          to="/sequential" 
          class="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2"
          :class="$route.path === '/sequential' ? 'bg-white text-black' : 'text-white/80 hover:text-white'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          <span>顺序生成</span>
        </router-link>
        <router-link 
          to="/sequential-veo" 
          class="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2"
          :class="$route.path === '/sequential-veo' ? 'bg-white text-black' : 'text-white/80 hover:text-white'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <span>分段视频</span>
        </router-link>
        <router-link 
          to="/chat" 
          class="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2"
          :class="$route.path === '/chat' ? 'bg-white text-black' : 'text-white/80 hover:text-white'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
          <span>智能对话</span>
        </router-link>
      </div>
    </div>

    <!-- Background Gradient (Subtle) -->
    <div class="fixed inset-0 bg-gradient-to-b from-neutral-900/50 to-black pointer-events-none z-0"></div>

    <div class="relative z-10 max-w-7xl mx-auto p-8 pb-32 pt-24">
      <!-- Header -->
      <div class="flex items-center justify-between mb-12 animate-in slide-in-from-top-4 fade-in duration-500">
        <div class="flex items-center gap-4">
          <router-link 
            to="/i2v" 
            class="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-white/70 hover:text-white"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          </router-link>
          <h1 class="text-2xl font-medium tracking-wide">顺序图像生成</h1>
        </div>
        
        <div class="flex items-center gap-4">
           <div class="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-white/50">
             Vertex AI Gemini 3.0 Pro Image Preview
           </div>
        </div>
      </div>

      <!-- Main Content Area (Editor Layout) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left: Setup -->
        <div class="lg:col-span-3 space-y-4 animate-in slide-in-from-left-4 fade-in duration-500 delay-100">
          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl p-5 backdrop-blur-sm">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-sm font-medium text-white/80 flex items-center gap-2">
                <span class="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-mono">0</span>
                初始参考图
              </h2>
              <div class="text-[10px] text-white/30">
                {{ keyframes.length > 0 ? `${keyframes.length} 段 / ${keyframes.length + 1} 帧` : '未加载关键帧' }}
              </div>
            </div>

            <div class="mb-4 flex items-center gap-2">
              <select
                :value="activeKeyframeSourceId"
                @change="onKeyframeSourceChange"
                class="flex-1 min-w-0 h-9 rounded-xl bg-black/30 border border-white/10 px-3 text-xs text-white/70 outline-none focus:border-white/20"
              >
                <option v-for="s in keyframeSources" :key="s.id" :value="s.id">
                  {{ s.name }}
                </option>
              </select>
              <button
                class="h-9 px-3 rounded-xl border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 transition-all text-xs"
                @click="triggerKeyframeJsonInput"
                :disabled="generating"
              >
                上传JSON
              </button>
              <input ref="keyframeJsonInput" type="file" accept=".json,application/json" class="hidden" @change="onKeyframeJsonChange" />
            </div>

            <div
              class="relative aspect-square rounded-2xl border border-dashed border-white/10 hover:border-white/30 transition-all cursor-pointer overflow-hidden group bg-black/40 flex items-center justify-center"
              @click="triggerFileInput"
            >
              <img v-if="initialImage" :src="initialImage" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div v-else class="flex flex-col items-center text-white/30 group-hover:text-white/60 transition-colors">
                <svg class="w-10 h-10 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                <span class="text-xs font-medium">点击上传</span>
              </div>
              <div v-if="initialImage" class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                <span class="text-white text-xs font-medium">点击更换</span>
              </div>
              <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />
            </div>
            <div class="mt-4">
              <button
                @click="startGeneration"
                :disabled="!initialImage || generating || keyframes.length === 0"
                class="w-full py-2.5 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
                :class="generating ? 'bg-neutral-800 text-white/50' : 'bg-white text-black hover:bg-neutral-200'"
              >
                <n-spin v-if="generating" size="small" :stroke="generating ? '#ffffff' : '#000000'" />
                <span v-else>创建序列</span>
                <div v-if="!generating && initialImage" class="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"></div>
              </button>
              <div v-if="keyframes.length === 0" class="mt-2 text-center text-red-400/80 text-[10px] bg-red-500/10 py-2 rounded-lg border border-red-500/10">
                未加载到关键帧数据，请检查后端服务
              </div>
            </div>
          </div>

          <!-- MiMo Chat Panel -->
          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl p-5 backdrop-blur-sm">
            <h2 class="text-sm font-medium text-white/80 flex items-center gap-2 mb-4">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
              MiMo 智能对话
            </h2>
            <div class="space-y-3">
              <textarea
                v-model="mimoPrompt"
                placeholder="输入你的想法..."
                class="w-full min-h-[80px] resize-none rounded-2xl bg-black/30 border border-white/10 px-3 py-2 text-xs text-white/80 outline-none focus:border-white/20"
                :disabled="mimoLoading"
              ></textarea>
              <button
                @click="handleMimoChat"
                :disabled="!mimoPrompt || mimoLoading"
                class="w-full py-2.5 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
                :class="mimoLoading ? 'bg-neutral-800 text-white/50' : 'bg-white text-black hover:bg-neutral-200'"
              >
                <n-spin v-if="mimoLoading" size="small" stroke="#ffffff" />
                <span v-else>发送</span>
              </button>
              <div v-if="mimoResponse" class="mt-3 p-3 rounded-2xl bg-black/30 border border-white/10 text-xs text-white/70 whitespace-pre-wrap">
                {{ mimoResponse }}
              </div>
            </div>
          </div>

        </div>

        <!-- Center: Monitor -->
        <div class="lg:col-span-6 space-y-4 animate-in fade-in duration-500 delay-150">
          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-sm">
            <div class="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <div class="min-w-0">
                <div class="text-sm font-medium text-white/80">监看器</div>
                <div v-if="selectedStep" class="text-[10px] text-white/35 font-mono">
                  <template v-if="selectedStepIndex === 0">
                    参考帧（上传图） · Frame #1
                  </template>
                  <template v-else>
                    Frame #{{ selectedStepIndex + 1 }} · Keyframe {{ selectedStep.keyframeId }} · End
                  </template>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button
                  class="px-3 py-1 rounded-lg text-xs border transition-all"
                  :class="monitorView === 'reference' ? 'bg-white text-black border-white' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'"
                  @click="monitorView = 'reference'"
                  :disabled="steps.length === 0"
                >
                  参考
                </button>
                <button
                  class="px-3 py-1 rounded-lg text-xs border transition-all"
                  :class="monitorView === 'result' ? 'bg-white text-black border-white' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'"
                  @click="monitorView = 'result'"
                  :disabled="!selectedStep?.imageUrl"
                >
                  结果
                </button>
              </div>
            </div>

            <div class="aspect-video bg-black flex items-center justify-center relative overflow-hidden">
              <img
                v-if="steps.length > 0 && (monitorView === 'result' ? selectedStep?.imageUrl : getReferenceImageUrl(selectedStepIndex))"
                :src="monitorView === 'result' ? (selectedStep?.imageUrl as string) : (getReferenceImageUrl(selectedStepIndex) as string)"
                class="w-full h-full object-contain bg-black"
              />
              <div v-else class="text-white/20 text-sm">等待选择帧...</div>

              <div v-if="selectedStep?.status === 'generating'" class="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900/80 backdrop-blur-sm">
                <n-spin size="large" stroke="white" />
                <div class="mt-4 text-xs text-white/60 animate-pulse">正在生成...</div>
              </div>

              <div v-if="selectedStep?.status === 'failed'" class="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                <div class="text-xs text-red-400/90 line-clamp-2">{{ selectedStep.error || '生成失败' }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Inspector -->
        <div class="lg:col-span-3 space-y-4 animate-in slide-in-from-right-4 fade-in duration-500 delay-200">
          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl p-5 backdrop-blur-sm">
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-sm font-medium text-white/80">属性面板</h2>
              <span v-if="selectedStep" class="text-[10px] px-2 py-0.5 rounded-full border"
                :class="{
                  'border-white/5 text-white/20': selectedStep.status === 'pending',
                  'border-blue-500/30 text-blue-400 bg-blue-500/10': selectedStep.status === 'generating',
                  'border-green-500/30 text-green-400 bg-green-500/10': selectedStep.status === 'done',
                  'border-red-500/30 text-red-400 bg-red-500/10': selectedStep.status === 'failed'
                }"
              >
                {{ selectedStep.status }}
              </span>
            </div>

            <div v-if="steps.length === 0" class="text-white/25 text-xs">
              创建序列后可编辑与生成。
            </div>

            <div v-else class="space-y-3">
              <div class="text-[10px] text-white/35 font-mono">
                <template v-if="selectedStepIndex === 0">
                  参考帧（上传图） · Frame #1
                </template>
                <template v-else>
                  Keyframe {{ selectedStep?.keyframeId }} · End · Frame #{{ selectedStepIndex + 1 }}
                </template>
              </div>

              <div>
                <div class="text-[10px] text-white/40 mb-1">Prompt</div>
                <div v-if="selectedStepIndex === 0" class="min-h-[140px] rounded-2xl bg-black/30 border border-white/10 px-3 py-2 text-xs text-white/35 flex items-center">
                  参考帧来自你上传的图片，不需要 prompt，也不会生成。
                </div>
                <textarea
                  v-else
                  v-model="selectedPrompt"
                  class="w-full min-h-[140px] resize-none rounded-2xl bg-black/30 border border-white/10 px-3 py-2 text-xs text-white/80 outline-none focus:border-white/20"
                  :disabled="generating"
                ></textarea>
              </div>

              <div class="grid grid-cols-1 gap-2 pt-1">
                <button
                  class="w-full py-2.5 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 border"
                  :class="canGenerateSelected ? 'bg-white text-black border-white hover:bg-neutral-200' : 'bg-neutral-800 text-white/40 border-white/10 cursor-not-allowed'"
                  :disabled="!canGenerateSelected"
                  @click="generateCurrent"
                >
                  生成当前帧
                </button>
                <button
                  class="w-full py-2.5 rounded-xl font-medium transition-all flex items-center justify-center gap-2 border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                  :disabled="generating || steps.length === 0"
                  @click="generateNext"
                >
                  生成下一帧
                </button>
                <button
                  class="w-full py-2.5 rounded-xl font-medium transition-all flex items-center justify-center gap-2 border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                  :disabled="generating || steps.length === 0 || (selectedStepIndex === 0 ? steps.length < 2 : !canGenerateStep(selectedStepIndex))"
                  @click="regenerateFromHere"
                >
                  从此处重新生成
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Timeline -->
      <div class="mt-6 bg-neutral-900/50 border border-white/5 rounded-3xl p-4 backdrop-blur-sm">
        <div class="flex items-center justify-between mb-3">
          <div class="text-sm font-medium text-white/80">时间线</div>
          <div v-if="steps.length > 0" class="text-[10px] text-white/30 font-mono">Frame #{{ selectedStepIndex + 1 }}</div>
        </div>
        <div v-if="steps.length === 0" class="h-16 flex items-center justify-center text-white/20 text-xs border border-dashed border-white/5 rounded-2xl bg-white/[0.02]">
          创建序列后显示时间线...
        </div>
        <div v-else class="overflow-x-auto">
          <div class="min-w-max flex items-center gap-2 pb-1">
            <template v-for="(step, index) in steps" :key="index">
              <button
                class="w-28 shrink-0 rounded-2xl border overflow-hidden transition-all"
                :class="index === selectedStepIndex ? 'border-blue-500/40 ring-1 ring-blue-500/30 bg-blue-500/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'"
                @click="selectStep(index)"
              >
                <div class="h-10 bg-black/40 flex items-center justify-center overflow-hidden">
                  <img v-if="step.imageUrl" :src="step.imageUrl" class="w-full h-full object-cover opacity-80" />
                  <div v-else class="text-[10px] text-white/20">—</div>
                </div>
                <div class="px-2 py-1 flex items-center justify-between">
                  <span class="text-[10px] text-white/40 font-mono">#{{ index + 1 }}</span>
                  <span class="text-[10px] px-1.5 py-0.5 rounded-full border"
                    :class="{
                      'border-white/5 text-white/20': step.status === 'pending',
                      'border-blue-500/30 text-blue-400 bg-blue-500/10': step.status === 'generating',
                      'border-green-500/30 text-green-400 bg-green-500/10': step.status === 'done',
                      'border-red-500/30 text-red-400 bg-red-500/10': step.status === 'failed'
                    }"
                  >
                    {{ index === 0 ? 'REF' : 'F' }}
                  </span>
                </div>
              </button>

              <div v-if="index < keyframes.length" class="w-28 shrink-0 flex items-center justify-center">
                <div class="w-full h-12 rounded-2xl border border-white/10 bg-white/[0.03] flex flex-col justify-center px-2">
                  <div class="text-[10px] text-white/35 font-mono truncate">KF {{ keyframes[index].id }}</div>
                  <div class="text-[10px] text-white/50 truncate">
                    {{ keyframes[index].name || keyframes[index].part || '段落' }}
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { NSpin, useMessage } from 'naive-ui'
import { getKeyframes, getKeyframeSources, setActiveKeyframeSource, uploadKeyframeSource, upsertSequence, upsertSequenceFrame, createImagenTask, createMiMoChatTask } from '../api'
import type { KeyframeSource } from '../api'

const message = useMessage()

// MiMo Chat State
const mimoPrompt = ref('')
const mimoResponse = ref('')
const mimoLoading = ref(false)

const handleMimoChat = async () => {
  if (!mimoPrompt.value || mimoLoading.value) return
  mimoLoading.value = true
  mimoResponse.value = ''
  try {
    const res = await createMiMoChatTask({ prompt: mimoPrompt.value })
    if (res.ok && res.data) {
      mimoResponse.value = res.data.content
    } else {
      throw new Error(res.error?.message || 'Invalid response from MiMo API')
    }
  } catch (err: any) {
    mimoResponse.value = `Error: ${err.message}`
  } finally {
    mimoLoading.value = false
  }
}

// Data Types
interface Keyframe {
  id: number
  part: string
  name: string
  start_frame: string
  end_frame: string
  duration: number
  order: number
}

interface GenerationStep {
  id: number // Global step index
  keyframeId: number
  type: 'start' | 'end'
  prompt: string
  status: 'pending' | 'generating' | 'done' | 'failed'
  imageUrl?: string
  error?: string
}

// State
const keyframes = ref<Keyframe[]>([])
const steps = ref<GenerationStep[]>([])
const initialImage = ref<string>('')
const fileInput = ref<HTMLInputElement | null>(null)
const keyframeJsonInput = ref<HTMLInputElement | null>(null)
const generating = ref(false)
const jobId = ref<string>('')
const selectedStepIndex = ref(0)
const monitorView = ref<'result' | 'reference'>('result')
const keyframeSources = ref<KeyframeSource[]>([])
const activeKeyframeSourceId = ref<string>('builtin')

const selectedStep = computed(() => steps.value[selectedStepIndex.value] || null)
const selectedPrompt = computed({
  get: () => selectedStep.value?.prompt || '',
  set: (val: string) => {
    const idx = selectedStepIndex.value
    if (!steps.value[idx]) return
    steps.value[idx].prompt = val
  },
})

const isSelectableStep = (index: number) => index >= 0 && index < steps.value.length

const selectStep = (index: number) => {
  if (!isSelectableStep(index)) return
  selectedStepIndex.value = index
  monitorView.value = steps.value[index]?.imageUrl ? 'result' : 'reference'
}

const canGenerateStep = (index: number) => {
  if (!isSelectableStep(index)) return false
  if (!initialImage.value) return false
  if (generating.value) return false
  if (index === 0) return false
  return steps.value[index - 1]?.status === 'done'
}

const canGenerateSelected = computed(() => {
  const step = selectedStep.value
  if (!step) return false
  if (step.status === 'done') return false
  return canGenerateStep(selectedStepIndex.value)
})

const resetFromIndex = (startIndex: number) => {
  for (let j = startIndex; j < steps.value.length; j++) {
    steps.value[j].status = 'pending'
    steps.value[j].error = undefined
    steps.value[j].imageUrl = undefined
    ;(steps.value[j] as any).base64 = undefined
  }
}

const generateCurrent = async () => {
  if (!canGenerateSelected.value) return
  await processWorkflow(selectedStepIndex.value)
}

const generateNext = async () => {
  if (!initialImage.value || steps.value.length === 0) return
  if (generating.value) return
  for (let i = Math.min(selectedStepIndex.value + 1, steps.value.length - 1); i < steps.value.length; i++) {
    if (steps.value[i].status === 'done') continue
    if (!canGenerateStep(i)) continue
    selectStep(i)
    await processWorkflow(i)
    return
  }
  message.info('没有可生成的下一帧')
}

const regenerateFromHere = async () => {
  if (!isSelectableStep(selectedStepIndex.value)) return
  if (selectedStepIndex.value === 0) {
    if (steps.value.length < 2) return
    resetFromIndex(1)
    selectStep(1)
    await processWorkflow(1)
    return
  }
  if (!canGenerateStep(selectedStepIndex.value)) return
  resetFromIndex(selectedStepIndex.value)
  await processWorkflow(selectedStepIndex.value)
}

const getReferenceImageUrl = (index: number): string | undefined => {
  if (!initialImage.value) return undefined
  if (index <= 0) return initialImage.value
  const prev = steps.value[index - 1] as any
  if (prev?.imageUrl) return prev.imageUrl
  if (prev?.base64) return `data:image/png;base64,${prev.base64}`
  return undefined
}

// Init
onMounted(async () => {
  await loadKeyframeSources()
  await loadKeyframes()
})

// Actions
const loadKeyframeSources = async () => {
  try {
    const res = await getKeyframeSources()
    const data = res.data || res
    if (!Array.isArray(data?.sources)) {
      keyframeSources.value = [{ id: 'builtin', name: '内置 Keyframe_Prompt.json', kind: 'builtin' }]
      activeKeyframeSourceId.value = 'builtin'
      return
    }
    keyframeSources.value = data.sources
    activeKeyframeSourceId.value = typeof data?.activeId === 'string' ? data.activeId : 'builtin'
  } catch (e) {
    keyframeSources.value = [{ id: 'builtin', name: '内置 Keyframe_Prompt.json', kind: 'builtin' }]
    activeKeyframeSourceId.value = 'builtin'
  }
}

const loadKeyframes = async () => {
  try {
    const res = await getKeyframes()
    const data = res.data || res
    if (data?.keyframes) {
      keyframes.value = data.keyframes
      return
    }
    console.error('Invalid keyframe response structure:', res)
    message.error('关键帧数据格式错误')
  } catch (e) {
    message.error('加载关键帧数据出错，请检查后端服务是否启动')
    console.error(e)
  }
}

const triggerKeyframeJsonInput = () => {
  keyframeJsonInput.value?.click()
}

const onKeyframeSourceChange = async (e: Event) => {
  const id = (e.target as HTMLSelectElement).value
  activeKeyframeSourceId.value = id
  try {
    const res = await setActiveKeyframeSource(id)
    const data = res.data || res
    if (typeof data?.activeId === 'string') activeKeyframeSourceId.value = data.activeId
    steps.value = []
    selectedStepIndex.value = 0
    monitorView.value = 'reference'
    await loadKeyframeSources()
    await loadKeyframes()
    message.success('已切换关键帧脚本')
  } catch (err: any) {
    message.error(err?.response?.data?.message || err?.message || '切换关键帧脚本失败')
    await loadKeyframeSources()
  }
}

const onKeyframeJsonChange = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const json = JSON.parse(text)
    const uploadRes = await uploadKeyframeSource({ name: file.name, json })
    const uploadData = uploadRes.data || uploadRes
    if (typeof uploadData?.activeId === 'string') activeKeyframeSourceId.value = uploadData.activeId
    steps.value = []
    selectedStepIndex.value = 0
    monitorView.value = 'reference'
    await loadKeyframeSources()
    await loadKeyframes()
    message.success('已上传并启用关键帧 JSON')
  } catch (err: any) {
    message.error(err?.response?.data?.message || err?.message || '上传关键帧 JSON 失败')
  } finally {
    input.value = ''
  }
}

const triggerFileInput = () => {
  fileInput.value?.click()
}

const onFileChange = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    initialImage.value = e.target?.result as string
    if (steps.value.length > 0 && steps.value[0]) {
      steps.value[0].imageUrl = initialImage.value
      ;(steps.value[0] as any).base64 = initialImage.value.split(',')[1] || ''
      steps.value[0].status = 'done'
      steps.value[0].error = undefined
      resetFromIndex(1)
      selectStep(0)
      monitorView.value = 'reference'
      if (jobId.value) {
        upsertSequenceFrame(jobId.value, { index: 1, imageUrl: initialImage.value, keyframeId: steps.value[0].keyframeId }).catch(() => undefined)
      }
    }
  }
  reader.readAsDataURL(file)
  
  // Reset input
  input.value = ''
}

const startGeneration = async () => {
  if (!initialImage.value || keyframes.value.length === 0) return
  
  // Initialize steps display
  steps.value = []
  let stepCount = 1
  const first = keyframes.value[0]
  steps.value.push({
    id: stepCount++,
    keyframeId: first.id,
    type: 'start',
    prompt: '',
    status: 'done',
    imageUrl: initialImage.value
  })
  ;(steps.value[0] as any).base64 = initialImage.value.split(',')[1] || ''
  for (const k of keyframes.value) {
    steps.value.push({
      id: stepCount++,
      keyframeId: k.id,
      type: 'end',
      prompt: k.end_frame,
      status: 'pending'
    })
  }

  jobId.value = 'job-' + Date.now() // Generate new Job ID
  try {
    // 先创建序列，确保序列文件存在
    await upsertSequence({ jobId: jobId.value, keyframeSourceId: activeKeyframeSourceId.value })
    // 然后保存首帧
    await upsertSequenceFrame(jobId.value, { index: 1, imageUrl: initialImage.value, keyframeId: steps.value[0].keyframeId })
  } catch (e) {
    console.error('保存序列或首帧失败:', e)
    message.error('保存序列或首帧失败，请检查后端服务')
  }
  selectedStepIndex.value = 0
  monitorView.value = 'reference'
}

const processWorkflow = async (startIndex: number = 0) => {
  if (!initialImage.value || steps.value.length === 0) return
  
  generating.value = true
  
  try {
    // Only process the specific step at startIndex (User Control Mode)
    const i = startIndex
    if (i >= steps.value.length) return
    if (i === 0) {
      message.info('参考帧不需要生成')
      return
    }
    if (i > 0 && steps.value[i - 1]?.status !== 'done') {
      message.warning('请先生成上一帧')
      return
    }

    const step = steps.value[i]
    step.status = 'generating'
    step.error = undefined

    const getBase64 = (idx: number): string => {
      if (idx === -1) return initialImage.value.split(',')[1]
      return (steps.value[idx] as any).base64 || ''
    }

    try {
        const res = await createImagenTask({
          prompt: step.prompt,
          referenceImageBase64: getBase64(i - 1),
          model: 'gemini-3-pro-image-preview',
          jobId: jobId.value
        })
        
        const data = res.data || res
        // Backend returns bytesBase64Encoded directly in the response object (via ok() wrapper)
        // or potentially nested if wrapped differently.
        // Based on apiResponse.ts: ok(payload) -> { ok: true, ...payload }
        const base64Data = data.base64 || data.bytesBase64Encoded || data.data?.base64 || data.data?.bytesBase64Encoded

        if (base64Data) {
          const url = typeof data?.imageUrl === 'string' && data.imageUrl ? String(data.imageUrl) : `data:image/png;base64,${base64Data}`
          step.imageUrl = url
          ;(step as any).base64 = base64Data // Store base64 for next step
          step.status = 'done'
          if (selectedStepIndex.value === i) {
            monitorView.value = 'result'
          }
          upsertSequenceFrame(jobId.value, { index: i + 1, imageUrl: url, keyframeId: step.keyframeId }).catch(() => undefined)
        } else {
          console.error('[SequentialGeneration] Generation failed:', data)
          throw new Error(data.message || 'Unknown error (No base64 data returned)')
        }
      } catch (e: any) {
        console.error('[SequentialGeneration] Error:', e)
        step.status = 'failed'
        // Handle Axios error structure
        const errorMsg = e.response?.data?.message || e.message || 'Generation failed'
        step.error = errorMsg
        // Don't throw, just stop
      }

  } finally {
    generating.value = false
  }
}
</script>
