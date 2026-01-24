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

    <div class="fixed inset-0 bg-gradient-to-b from-neutral-900/50 to-black pointer-events-none z-0"></div>

    <div class="relative z-10 max-w-7xl mx-auto p-8 pb-32 pt-24">
      <div class="flex items-center justify-between mb-12 animate-in slide-in-from-top-4 fade-in duration-500">
        <div class="flex items-center gap-4">
          <router-link
            to="/sequential"
            class="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-white/70 hover:text-white"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          </router-link>
          <h1 class="text-2xl font-medium tracking-wide">分段视频生成</h1>
        </div>
        <div class="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-white/50">
          Vertex AI Veo
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-3 space-y-4 animate-in slide-in-from-left-4 fade-in duration-500 delay-100">
          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl p-5 backdrop-blur-sm space-y-3">
            <div class="flex items-center justify-between">
              <div class="text-sm font-medium text-white/80">图片序列</div>
              <button
                class="h-8 px-3 rounded-xl border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 transition-all text-xs"
                @click="refreshSequences"
                :disabled="loadingSequences"
              >
                刷新
              </button>
            </div>

            <select
              v-model="selectedJobId"
              class="w-full h-9 rounded-xl bg-black/30 border border-white/10 px-3 text-xs text-white/70 outline-none focus:border-white/20"
              :disabled="loadingSequences"
            >
              <option value="" disabled>选择一个已生成序列</option>
              <option v-for="s in sequences" :key="s.jobId" :value="s.jobId">
                {{ s.jobId }}{{ s.frameCount ? ` · ${s.frameCount}帧` : '' }}
              </option>
            </select>

            <div class="text-[10px] text-white/35">
              <span v-if="frames.length > 0">已加载 {{ frames.length }} 帧（Frame1 为参考图）</span>
              <span v-else>请先在顺序生图里生成图片并保存序列</span>
            </div>
          </div>

          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl p-5 backdrop-blur-sm space-y-3">
            <div class="flex items-center justify-between">
              <div class="text-sm font-medium text-white/80">视频脚本 JSON</div>
              <button
                class="h-8 px-3 rounded-xl border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 transition-all text-xs"
                @click="triggerVideoPromptsJsonInput"
                :disabled="generating"
              >
                上传JSON
              </button>
              <input ref="videoPromptsJsonInput" type="file" accept=".json,application/json" class="hidden" @change="onVideoPromptsJsonChange" />
            </div>

            <select
              :value="activeVideoPromptSourceId"
              @change="onVideoPromptSourceChange"
              class="w-full h-9 rounded-xl bg-black/30 border border-white/10 px-3 text-xs text-white/70 outline-none focus:border-white/20"
              :disabled="generating"
            >
              <option v-for="s in videoPromptSources" :key="s.id" :value="s.id">
                {{ s.name }}
              </option>
            </select>

            <div class="text-[10px] text-white/35">
              <span v-if="videoPrompts.length > 0">已加载 {{ videoPrompts.length }} 段</span>
              <span v-else>请上传或选择 video_prompts JSON</span>
            </div>
          </div>

          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl p-5 backdrop-blur-sm space-y-3">
            <div class="text-sm font-medium text-white/80">Veo 总控</div>
            <div class="grid grid-cols-2 gap-2">
              <select v-model="veoModel" class="h-9 rounded-xl bg-black/30 border border-white/10 px-3 text-xs text-white/70 outline-none focus:border-white/20">
                <option value="veo3.1">Veo 3.1</option>
                <option value="veo3.1fast">Veo 3.1 Fast</option>
              </select>
              <select v-model="resolution" class="h-9 rounded-xl bg-black/30 border border-white/10 px-3 text-xs text-white/70 outline-none focus:border-white/20">
                <option value="720P">720P</option>
                <option value="1080P">1080P</option>
                <option value="4K">4K</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <select v-model.number="duration" class="h-9 rounded-xl bg-black/30 border border-white/10 px-3 text-xs text-white/70 outline-none focus:border-white/20">
                <option :value="4">4s</option>
                <option :value="6">6s</option>
                <option :value="8">8s</option>
              </select>
              <input
                v-model="seedText"
                placeholder="seed(可选)"
                class="h-9 rounded-xl bg-black/30 border border-white/10 px-3 text-xs text-white/70 outline-none focus:border-white/20"
              />
            </div>
            <div class="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 h-9">
              <div class="text-xs text-white/60">使用JSON时长</div>
              <input type="checkbox" v-model="useJsonDuration" class="accent-white" />
            </div>
            <div class="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 h-9">
              <div class="text-xs text-white/60">生成声音</div>
              <input type="checkbox" v-model="generateAudio" class="accent-white" />
            </div>
            <textarea
              v-model="negativePrompt"
              placeholder="negative_prompt(可选)"
              class="w-full min-h-[90px] resize-none rounded-2xl bg-black/30 border border-white/10 px-3 py-2 text-xs text-white/70 outline-none focus:border-white/20"
            ></textarea>
          </div>
        </div>

        <div class="lg:col-span-6 space-y-4 animate-in fade-in duration-500 delay-150">
          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-sm">
            <div class="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <div class="min-w-0">
                <div class="text-sm font-medium text-white/80">监看器</div>
                <div v-if="selectedSegment" class="text-[10px] text-white/35 font-mono">
                  {{ selectedSegment.part }} · {{ selectedSegment.name }} · {{ selectedSegment.order }}
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button
                  class="px-3 py-1 rounded-lg text-xs border transition-all"
                  :class="monitorView === 'start' ? 'bg-white text-black border-white' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'"
                  @click="monitorView = 'start'"
                  :disabled="!selectedSegment"
                >
                  Start
                </button>
                <button
                  class="px-3 py-1 rounded-lg text-xs border transition-all"
                  :class="monitorView === 'end' ? 'bg-white text-black border-white' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'"
                  @click="monitorView = 'end'"
                  :disabled="!selectedSegment"
                >
                  End
                </button>
              </div>
            </div>
            <div class="aspect-video bg-black flex items-center justify-center relative overflow-hidden">
              <img
                v-if="monitorImageUrl"
                :src="monitorImageUrl"
                class="w-full h-full object-contain bg-black"
              />
              <div v-else class="text-white/20 text-sm">请选择段落</div>
            </div>
          </div>

          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl p-5 backdrop-blur-sm">
            <div class="flex items-center justify-between mb-3">
              <div class="text-sm font-medium text-white/80">段落列表</div>
              <div v-if="segments.length > 0" class="text-[10px] text-white/35 font-mono">
                {{ selectedSegmentIndex + 1 }}/{{ segments.length }}
              </div>
            </div>
            <div v-if="segments.length === 0" class="h-40 flex items-center justify-center text-white/20 text-xs border border-dashed border-white/5 rounded-2xl bg-white/[0.02]">
              等待加载 video_prompts...
            </div>
            <div v-else class="space-y-2">
              <button
                v-for="(seg, idx) in segments"
                :key="seg.localId"
                class="w-full rounded-2xl border border-white/5 bg-black/20 hover:bg-white/[0.03] transition-all overflow-hidden text-left"
                :class="idx === selectedSegmentIndex ? 'ring-1 ring-blue-500/40' : ''"
                @click="selectSegment(idx)"
              >
                <div class="px-4 py-3 flex items-center justify-between">
                  <div class="min-w-0">
                    <div class="text-xs text-white/80 truncate">{{ seg.name || seg.part }}</div>
                    <div class="text-[10px] text-white/35 truncate">
                      {{ seg.description || seg.prompt }}
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] px-2 py-0.5 rounded-full border"
                      :class="{
                        'border-white/10 text-white/30': seg.status === 'pending',
                        'border-blue-500/30 text-blue-400 bg-blue-500/10': seg.status === 'generating',
                        'border-green-500/30 text-green-400 bg-green-500/10': seg.status === 'done',
                        'border-red-500/30 text-red-400 bg-red-500/10': seg.status === 'failed'
                      }"
                    >
                      {{ seg.status }}
                    </span>
                  </div>
                </div>
                <div v-if="seg.videoUrl" class="border-t border-white/5 bg-black/30">
                  <video :src="seg.videoUrl" class="w-full h-56 object-contain bg-black" controls loop muted playsinline></video>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div class="lg:col-span-3 space-y-4 animate-in slide-in-from-right-4 fade-in duration-500 delay-200">
          <div class="bg-neutral-900/50 border border-white/5 rounded-3xl p-5 backdrop-blur-sm">
            <div class="flex items-center justify-between mb-3">
              <div class="text-sm font-medium text-white/80">属性面板</div>
              <span v-if="selectedSegment" class="text-[10px] px-2 py-0.5 rounded-full border"
                :class="{
                  'border-white/10 text-white/30': selectedSegment.status === 'pending',
                  'border-blue-500/30 text-blue-400 bg-blue-500/10': selectedSegment.status === 'generating',
                  'border-green-500/30 text-green-400 bg-green-500/10': selectedSegment.status === 'done',
                  'border-red-500/30 text-red-400 bg-red-500/10': selectedSegment.status === 'failed'
                }"
              >
                {{ selectedSegment.status }}
              </span>
            </div>

            <div v-if="!selectedSegment" class="text-white/25 text-xs">
              请选择一个段落。
            </div>

            <div v-else class="space-y-3">
              <div class="text-[10px] text-white/35 font-mono">
                start={{ selectedSegment.start_keyframe }} end={{ selectedSegment.end_keyframe }} · duration={{ selectedDurationSeconds }}s
              </div>

              <div class="grid grid-cols-2 gap-2">
                <div class="rounded-2xl border border-white/10 bg-black/30 overflow-hidden">
                  <div class="px-2 py-1 text-[10px] text-white/40 border-b border-white/5">Start</div>
                  <div class="aspect-video bg-black flex items-center justify-center overflow-hidden">
                    <img v-if="selectedStartFrameUrl" :src="selectedStartFrameUrl" class="w-full h-full object-cover opacity-90" />
                    <div v-else class="text-[10px] text-white/25">无</div>
                  </div>
                </div>
                <div class="rounded-2xl border border-white/10 bg-black/30 overflow-hidden">
                  <div class="px-2 py-1 text-[10px] text-white/40 border-b border-white/5">End</div>
                  <div class="aspect-video bg-black flex items-center justify-center overflow-hidden">
                    <img v-if="selectedEndFrameUrl" :src="selectedEndFrameUrl" class="w-full h-full object-cover opacity-90" />
                    <div v-else class="text-[10px] text-white/25">无</div>
                  </div>
                </div>
              </div>

              <div>
                <div class="text-[10px] text-white/40 mb-1">Prompt</div>
                <textarea
                  v-model="selectedPrompt"
                  class="w-full min-h-[140px] resize-none rounded-2xl bg-black/30 border border-white/10 px-3 py-2 text-xs text-white/80 outline-none focus:border-white/20"
                  :disabled="generating"
                ></textarea>
              </div>

              <div v-if="selectedSegment.error" class="text-xs text-red-400/90 bg-red-500/10 border border-red-500/10 rounded-2xl p-3">
                {{ selectedSegment.error }}
              </div>

              <div class="grid grid-cols-1 gap-2 pt-1">
                <button
                  class="w-full py-2.5 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 border"
                  :class="canGenerateSelected ? 'bg-white text-black border-white hover:bg-neutral-200' : 'bg-neutral-800 text-white/40 border-white/10 cursor-not-allowed'"
                  :disabled="!canGenerateSelected"
                  @click="generateCurrent"
                >
                  <n-spin v-if="selectedSegment.status === 'generating'" size="small" :stroke="'#ffffff'" />
                  <span v-else>生成当前段</span>
                </button>
                <button
                  class="w-full py-2.5 rounded-xl font-medium transition-all flex items-center justify-center gap-2 border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                  :disabled="generating || segments.length === 0"
                  @click="generateNext"
                >
                  生成下一段
                </button>
                <button
                  class="w-full py-2.5 rounded-xl font-medium transition-all flex items-center justify-center gap-2 border border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                  :disabled="generating || segments.length === 0"
                  @click="regenerateFromHere"
                >
                  从此处重新生成
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { NSpin, useMessage } from 'naive-ui'
import {
  createVertexTask,
  getSequences,
  getSequence,
  getVideoPrompts,
  getVideoPromptSources,
  setActiveVideoPromptSource,
  uploadVideoPromptSource,
} from '../api'
import type { SequenceSummary, VideoPromptSource } from '../api'

const message = useMessage()

type SequenceFrame = {
  index: number
  imageUrl: string
  keyframeId?: number
}

type VideoPrompt = {
  id: number
  part: string
  name: string
  start_keyframe: number
  end_keyframe: number
  duration: number
  order: number
  prompt: string
  description?: string
}

type SegmentStatus = 'pending' | 'generating' | 'done' | 'failed'

type Segment = VideoPrompt & {
  localId: string
  status: SegmentStatus
  videoUrl?: string
  error?: string
}

const loadingSequences = ref(false)
const sequences = ref<SequenceSummary[]>([])
const selectedJobId = ref<string>('')
const frames = ref<SequenceFrame[]>([])

const videoPromptsJsonInput = ref<HTMLInputElement | null>(null)
const videoPromptSources = ref<VideoPromptSource[]>([])
const activeVideoPromptSourceId = ref<string>('builtin')
const videoPrompts = ref<VideoPrompt[]>([])

const segments = ref<Segment[]>([])
const selectedSegmentIndex = ref(0)
const monitorView = ref<'start' | 'end'>('start')
const generating = computed(() => segments.value.some(s => s.status === 'generating'))

const veoModel = ref<'veo3.1' | 'veo3.1fast'>('veo3.1')
const resolution = ref<'720P' | '1080P' | '4K'>('720P')
const duration = ref<number>(8)
const useJsonDuration = ref(true)
const generateAudio = ref(false)
const negativePrompt = ref('')
const seedText = ref('')

const seed = computed(() => {
  const t = seedText.value.trim()
  if (!t) return undefined
  const n = Number(t)
  if (!Number.isFinite(n)) return undefined
  return Math.trunc(n)
})

const frameMap = computed(() => {
  const map = new Map<number, SequenceFrame>()
  for (const f of frames.value) {
    if (Number.isFinite(Number(f.index))) map.set(Number(f.index), f)
  }
  return map
})

const selectedSegment = computed(() => segments.value[selectedSegmentIndex.value] || null)

const selectedDurationSeconds = computed(() => {
  if (!selectedSegment.value) return duration.value
  return useJsonDuration.value ? Number(selectedSegment.value.duration) || duration.value : duration.value
})

const backendOrigin = computed(() => {
  const origin = window.location.origin
  if (origin.includes(':5173')) return 'http://localhost:3000'
  return origin
})

const toBackendAbsolute = (url: string) => {
  if (!url) return ''
  if (url.startsWith('data:image')) return url
  if (url.startsWith('/')) return new URL(url, backendOrigin.value).toString()
  return url
}

const selectedStartFrameUrl = computed(() => {
  const seg = selectedSegment.value
  if (!seg) return undefined
  const f = frameMap.value.get(Number(seg.start_keyframe))
  const url = f?.imageUrl
  if (!url || !url.trim()) return undefined
  // 过滤掉空的base64图片数据
  if (url.startsWith('data:image') && url.includes('base64,AA==')) return undefined
  return url
})

const selectedEndFrameUrl = computed(() => {
  const seg = selectedSegment.value
  if (!seg) return undefined
  const f = frameMap.value.get(Number(seg.end_keyframe))
  const url = f?.imageUrl
  if (!url || !url.trim()) return undefined
  // 过滤掉空的base64图片数据
  if (url.startsWith('data:image') && url.includes('base64,AA==')) return undefined
  return url
})

const monitorImageUrl = computed(() => {
  const seg = selectedSegment.value
  if (!seg) return undefined
  const url = monitorView.value === 'start' ? selectedStartFrameUrl.value : selectedEndFrameUrl.value
  if (!url || !url.trim()) return undefined
  // 过滤掉空的base64图片数据
  if (url.startsWith('data:image') && url.includes('base64,AA==')) return undefined
  return url
})

const selectedPrompt = computed({
  get: () => selectedSegment.value?.prompt || '',
  set: (val: string) => {
    const seg = selectedSegment.value
    if (!seg) return
    seg.prompt = val
  },
})

const canGenerateSelected = computed(() => {
  const seg = selectedSegment.value
  if (!seg) return false
  if (generating.value) return false
  if (!selectedStartFrameUrl.value || !selectedEndFrameUrl.value) return false
  if (seg.status === 'done') return false
  return true
})

const rebuildSegments = () => {
  const list = [...videoPrompts.value].sort((a, b) => Number(a.order) - Number(b.order))
  segments.value = list.map(v => ({
    ...v,
    localId: `${v.id}-${v.order}-${v.part}`,
    status: 'pending',
  }))
  selectedSegmentIndex.value = 0
  monitorView.value = 'start'
}

const refreshSequences = async () => {
  loadingSequences.value = true
  try {
    const res = await getSequences({ limit: 50 })
    const data = res.data || res
    sequences.value = Array.isArray(data?.sequences) ? data.sequences : []
    if (!selectedJobId.value && sequences.value.length > 0) {
      selectedJobId.value = sequences.value[0].jobId
    }
  } catch (e: any) {
    message.error(e?.response?.data?.message || e?.message || '读取序列列表失败')
  } finally {
    loadingSequences.value = false
  }
}

const loadSequenceFrames = async (jobId: string) => {
  try {
    const res = await getSequence(jobId)
    const data = res.data || res
    const seq = data?.sequence
    const arr = Array.isArray(seq?.frames) ? seq.frames : []
    frames.value = arr
      .map((f: any) => ({ index: Number(f.index), imageUrl: String(f.imageUrl || ''), keyframeId: f.keyframeId }))
      .filter((f: SequenceFrame) => Number.isFinite(f.index) && Boolean(f.imageUrl))
      .sort((a: SequenceFrame, b: SequenceFrame) => a.index - b.index)
  } catch (e: any) {
    frames.value = []
    message.error(e?.response?.data?.message || e?.message || '读取序列失败')
  }
}

const loadVideoPromptSources = async () => {
  try {
    const res = await getVideoPromptSources()
    const data = res.data || res
    videoPromptSources.value = Array.isArray(data?.sources) ? data.sources : [{ id: 'builtin', name: '内置(空)', kind: 'builtin' }]
    activeVideoPromptSourceId.value = typeof data?.activeId === 'string' ? data.activeId : 'builtin'
  } catch {
    videoPromptSources.value = [{ id: 'builtin', name: '内置(空)', kind: 'builtin' }]
    activeVideoPromptSourceId.value = 'builtin'
  }
}

const loadVideoPrompts = async () => {
  try {
    const res = await getVideoPrompts()
    const data = res.data || res
    const arr = Array.isArray(data?.video_prompts) ? data.video_prompts : []
    videoPrompts.value = arr
    rebuildSegments()
  } catch (e: any) {
    videoPrompts.value = []
    segments.value = []
    message.error(e?.response?.data?.message || e?.message || '读取 video_prompts 失败')
  }
}

const onVideoPromptSourceChange = async (e: Event) => {
  const id = (e.target as HTMLSelectElement).value
  activeVideoPromptSourceId.value = id
  try {
    await setActiveVideoPromptSource(id)
    await loadVideoPromptSources()
    await loadVideoPrompts()
    message.success('已切换视频脚本')
  } catch (err: any) {
    message.error(err?.response?.data?.message || err?.message || '切换视频脚本失败')
    await loadVideoPromptSources()
  }
}

const triggerVideoPromptsJsonInput = () => {
  videoPromptsJsonInput.value?.click()
}

const onVideoPromptsJsonChange = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const json = JSON.parse(text)
    await uploadVideoPromptSource({ name: file.name, json })
    await loadVideoPromptSources()
    await loadVideoPrompts()
    message.success('已上传并启用视频脚本 JSON')
  } catch (err: any) {
    message.error(err?.response?.data?.message || err?.message || '上传视频脚本 JSON 失败')
  } finally {
    input.value = ''
  }
}

const selectSegment = (idx: number) => {
  if (idx < 0 || idx >= segments.value.length) return
  selectedSegmentIndex.value = idx
  monitorView.value = 'start'
}

const generateSegmentAt = async (idx: number) => {
  const seg = segments.value[idx]
  if (!seg) return
  const startUrl = frameMap.value.get(Number(seg.start_keyframe))?.imageUrl
  const endUrl = frameMap.value.get(Number(seg.end_keyframe))?.imageUrl
  if (!startUrl || !endUrl) {
    seg.status = 'failed'
    seg.error = 'start/end 帧不存在，请先完成顺序生图并持久化序列'
    return
  }

  seg.status = 'generating'
  seg.error = undefined
  try {
    const payload = {
      model: veoModel.value,
      prompt: seg.prompt,
      img_url: toBackendAbsolute(startUrl),
      end_img_url: toBackendAbsolute(endUrl),
      negative_prompt: negativePrompt.value || undefined,
      generate_audio: generateAudio.value,
      resolution: resolution.value,
      duration: useJsonDuration.value ? seg.duration : duration.value,
      seed: seed.value,
    }
    const res = await createVertexTask(payload)
    const data = res.data || res
    
    // 检查响应是否有效
    if (!data) {
      throw new Error('服务器未返回有效响应')
    }
    
    // 检查是否有错误信息
    if (data?.error) {
      throw new Error(data.error.message || data.error)
    }
    
    const videoUrl = data?.output?.video_url || data?.output?.videoUrl || data?.video_url || data?.videoUrl
    if (!videoUrl) throw new Error('未返回 video_url')
    
    seg.videoUrl = videoUrl
    seg.status = 'done'
  } catch (e: any) {
    seg.status = 'failed'
    
    // 更详细的错误处理
    if (e.code === 'ECONNABORTED') {
      seg.error = '请求超时，请检查网络连接或稍后重试'
    } else if (e.response?.status === 429) {
      seg.error = '请求过于频繁，请稍后重试'
    } else if (e.response?.status >= 500) {
      seg.error = '服务器内部错误，请稍后重试'
    } else if (e.response?.status >= 400) {
      seg.error = e.response?.data?.message || '请求参数错误'
    } else if (e.message?.includes('Network Error')) {
      seg.error = '网络连接错误，请检查网络连接'
    } else {
      seg.error = e?.response?.data?.message || e?.message || '生成失败'
    }
    
    console.error('生成视频段失败:', e)
  }
}

const generateCurrent = async () => {
  const idx = selectedSegmentIndex.value
  if (!canGenerateSelected.value) return
  await generateSegmentAt(idx)
}

const generateNext = async () => {
  if (generating.value) return
  for (let i = Math.min(selectedSegmentIndex.value, segments.value.length - 1); i < segments.value.length; i++) {
    if (segments.value[i].status === 'done') continue
    selectSegment(i)
    await generateSegmentAt(i)
    return
  }
  message.info('没有可生成的下一段')
}

const regenerateFromHere = async () => {
  if (generating.value) return
  const start = selectedSegmentIndex.value
  for (let i = start; i < segments.value.length; i++) {
    segments.value[i].status = 'pending'
    segments.value[i].videoUrl = undefined
    segments.value[i].error = undefined
  }
  await generateSegmentAt(start)
}

watch(selectedJobId, async jobId => {
  if (!jobId) {
    frames.value = []
    return
  }
  await loadSequenceFrames(jobId)
})

onMounted(async () => {
  await refreshSequences()
  await loadVideoPromptSources()
  await loadVideoPrompts()
  if (selectedJobId.value) await loadSequenceFrames(selectedJobId.value)
})
</script>
