<template>
  <div class="h-screen w-screen flex flex-col bg-black text-white overflow-hidden font-sans selection:bg-white/20">
    
    <!-- Cream Blur Gradient Background -->
    <div class="absolute inset-0 z-0 overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 animate-gradient-1"></div>
      <div class="absolute inset-0 bg-gradient-to-bl from-pink-100 via-yellow-50 to-orange-100 animate-gradient-2"></div>
      <div class="absolute inset-0 bg-gradient-to-tr from-orange-100 via-amber-50 to-pink-50 animate-gradient-3"></div>
      <div class="absolute inset-0 backdrop-blur-3xl bg-black/10"></div>
    </div>
    
    <!-- Main Content Area -->
    <div class="flex-1 overflow-hidden relative z-10">
      
      <!-- Session Cards Container -->
      <div class="h-full w-full flex overflow-hidden gap-4 p-4" :class="sessionCardsClass">
        <div 
          v-for="(card, index) in activeCards" 
          :key="card.id"
          class="flex-1 rounded-3xl bg-white/15 backdrop-blur-xl shadow-2xl border border-white/20 flex flex-col overflow-hidden min-w-0"
        >
          <!-- Card Header with Actions -->
          <div class="p-4 flex items-center justify-center">
            <!-- Horizontal Three-dot Button -->
            <button 
              @click="toggleCardMenu(card.id)"
              class="h-5 w-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 text-white/80 transition-all duration-300 flex items-center justify-center gap-1"
            >
              <div class="w-1 h-1 rounded-full bg-white/60"></div>
              <div class="w-1 h-1 rounded-full bg-white/60"></div>
              <div class="w-1 h-1 rounded-full bg-white/60"></div>
            </button>
          </div>
          
          <!-- Card Action Menu -->
          <div v-if="showingCardMenu === card.id" class="absolute top-12 left-1/2 transform -translate-x-1/2 flex items-center gap-1.5 z-10 transition-all duration-300">
            <!-- Clear Session Button -->
            <button 
              @click="clearCurrentSession(card.id)"
              class="w-8 h-8 rounded-full bg-white/15 hover:bg-orange-500/40 backdrop-blur-sm border border-white/10 text-white/80 transition-all duration-300 flex items-center justify-center"
              title="清空会话"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
            
            <!-- Fullscreen Button (Only show if multiple cards) -->
            <button 
              v-if="activeCards.length > 1"
              @click="toggleFullscreenCard(card.id)"
              class="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/10 text-white/80 transition-all duration-300 flex items-center justify-center"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 3v4l3 3m6-3v4l-3 3M3 10h18M3 14h18"></path></svg>
            </button>
            
            <!-- Close Button -->
            <button 
              @click="closeSessionCard(card.id)"
              class="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/10 text-white/80 transition-all duration-300 flex items-center justify-center"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
          
          <!-- Chat Area -->
          <div class="flex-1 flex flex-col overflow-hidden min-h-0">
            
            <!-- Empty State -->
            <div v-if="card.messages.length === 0" class="flex-1 flex flex-col items-center justify-center px-6 min-h-0">
              <div class="text-center max-w-3xl w-full">
                <h2 class="text-3xl font-semibold mb-4 text-white">今天有什么计划？</h2>
                <p class="text-white/60 mb-8">Chat 可以帮助您完成各种任务，从回答问题到生成创意内容。</p>
                
                <!-- Input Area - Centered -->
                <form @submit.prevent="sendMessage(card.id)" class="relative mb-4">
                  <input 
                    v-model="inputMessages[card.id]"
                    type="text"
                    placeholder="输入您的问题..."
                    class="w-full px-6 py-4 rounded-2xl bg-white/10 border border-white/10 text-white text-base focus:outline-none focus:ring-2 focus:ring-white/20 backdrop-blur-sm"
                    @keydown.enter.prevent="sendMessage(card.id)"
                  />
                  <button 
                    type="submit"
                    class="absolute right-3 top-1/2 transform -translate-y-1/2 w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/90 transition-all duration-200"
                    :disabled="!inputMessages[card.id].trim() || isTyping[card.id]"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                  </button>
                </form>
                <p class="text-xs text-white/40">
                  Chat 可以生成不准确的信息，包括关于人物、地点或事实的信息。请验证重要信息。
                </p>
              </div>
            </div>
            
            <!-- Message List -->
            <div v-else class="flex-1 flex flex-col overflow-hidden min-h-0">
              <div class="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
                <div 
                  v-for="(message, msgIndex) in card.messages" 
                  :key="msgIndex"
                  class="flex"
                  :class="message.role === 'user' ? 'justify-end' : 'justify-start'"
                >
                  <!-- User Message -->
                  <div v-if="message.role === 'user'" class="max-w-[80%]">
                    <div class="bg-white/20 backdrop-blur-xl border border-white/20 p-4 rounded-lg rounded-tl-none">
                      <p class="whitespace-pre-wrap text-sm text-white">{{ message.content }}</p>
                    </div>
                  </div>
                  
                  <!-- Assistant Message -->
                  <div v-else class="max-w-[80%]">
                    <div class="bg-white/10 backdrop-blur-sm border border-white/5 p-4 rounded-lg rounded-tr-none">
                      <p class="whitespace-pre-wrap text-sm text-white/90">{{ message.content }}</p>
                    </div>
                  </div>
                </div>
                
                <!-- Typing Indicator -->
                <div v-if="isTyping[card.id]" class="flex justify-start">
                  <div class="max-w-[80%] bg-white/10 backdrop-blur-sm border border-white/5 p-4 rounded-lg rounded-tr-none">
                    <div class="flex items-center space-x-1">
                      <div class="w-2 h-2 bg-white/60 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                      <div class="w-2 h-2 bg-white/60 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                      <div class="w-2 h-2 bg-white/60 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Input Area - Bottom -->
              <div class="p-6 pt-0">
                <form @submit.prevent="sendMessage(card.id)" class="relative">
                  <input 
                    v-model="inputMessages[card.id]"
                    type="text"
                    placeholder="输入您的问题..."
                    class="w-full px-6 py-4 rounded-2xl bg-white/10 border border-white/10 text-white text-base focus:outline-none focus:ring-2 focus:ring-white/20 backdrop-blur-sm"
                    @keydown.enter.prevent="sendMessage(card.id)"
                  />
                  <button 
                    type="submit"
                    class="absolute right-3 top-1/2 transform -translate-y-1/2 w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/90 transition-all duration-200"
                    :disabled="!inputMessages[card.id].trim() || isTyping[card.id]"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                  </button>
                </form>
                <p class="text-xs text-white/40 mt-2 text-center">
                  ChatGPT 可以生成不准确的信息，包括关于人物、地点或事实的信息。请验证重要信息。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Bottom Dock Bar -->
    <div class="h-20 bg-white/10 backdrop-blur-xl border-t border-white/20 relative z-20 flex items-center justify-center px-8">
      <div class="flex items-center gap-6">
        <!-- New Chat Button -->
        <div class="relative group">
          <button 
            @click="createNewCard"
            class="w-14 h-14 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/10 text-white/80 transition-all duration-300 flex items-center justify-center"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
          </button>
          <!-- Tooltip -->
          <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-white/90 text-black text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            新聊天
          </div>
        </div>
        
        <!-- Function List Button -->
        <div class="relative group">
          <button 
            @click="toggleFunctionList"
            class="w-14 h-14 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/20 text-white transition-all duration-300 flex items-center justify-center"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
          </button>
          <!-- Tooltip -->
          <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-white/90 text-black text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            功能列表
          </div>
        </div>
        
        <!-- Sessions List Button -->
        <div class="relative group">
          <button 
            @click="toggleSessionsList"
            class="w-14 h-14 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/10 text-white/80 transition-all duration-300 flex items-center justify-center"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
          </button>
          <!-- Tooltip -->
          <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-white/90 text-black text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            会话管理
          </div>
        </div>
      </div>
    </div>
    
    <!-- Sessions List Popup -->
    <div v-if="showSessionsList" class="fixed inset-0 bg-black/40 backdrop-blur-md z-30 flex items-center justify-center p-6" @click="closeSessionsList">
      <div class="w-full max-w-3xl p-8 max-h-[80vh] overflow-y-auto" @click.stop>
        <h3 class="text-lg font-semibold text-white mb-8 text-center">会话管理</h3>
        <div class="grid grid-cols-2 gap-6">
          <div 
            v-for="session in sessions" 
            :key="session.id"
            @click="openSessionAsCard(session.id)"
            class="p-8 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/10 hover:bg-white/25 transition-all duration-300 cursor-pointer"
          >
            <p class="text-base font-medium text-white/90 truncate">{{ session.title }}</p>
            <p class="text-xs text-white/40 truncate mt-1">{{ session.lastMessage || '无消息' }}</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Function List Popup -->
    <div v-if="showFunctionList" class="fixed inset-0 bg-black/40 backdrop-blur-md z-30 flex items-center justify-center p-6" @click="closeFunctionList">
      <div class="w-full max-w-3xl p-8 max-h-[80vh]" @click.stop>
        <h3 class="text-lg font-semibold text-white mb-8 text-center">功能列表</h3>
        <div class="grid grid-cols-2 gap-6">
          <button class="p-8 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/10 hover:bg-white/25 transition-all duration-300 flex flex-col items-center justify-center gap-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            <span class="text-base">文档助手</span>
          </button>
          <button class="p-8 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/10 hover:bg-white/25 transition-all duration-300 flex flex-col items-center justify-center gap-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
            <span class="text-base">聊天助手</span>
          </button>
          <button class="p-8 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/10 hover:bg-white/25 transition-all duration-300 flex flex-col items-center justify-center gap-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
            <span class="text-base">代码助手</span>
          </button>
          <button class="p-8 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/10 hover:bg-white/25 transition-all duration-300 flex flex-col items-center justify-center gap-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
            <span class="text-base">创意助手</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { createMiMoChatTask } from '../api'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface Session {
  id: string
  title: string
  messages: Message[]
  lastMessage?: string
  createdAt: number
}

// State
const sessions = ref<Session[]>([])
const activeCards = ref<Session[]>([])
const showSessionsList = ref(false)
const showFunctionList = ref(false)
const inputMessages = ref<Record<string, string>>({})
const isTyping = ref<Record<string, boolean>>({})
const showingCardMenu = ref<string | null>(null)
const fullscreenCards = ref<Record<string, boolean>>({})

// Computed
const sessionCardsClass = computed(() => {
  const count = activeCards.value.length
  if (count === 1) return ''
  if (count === 2) return 'grid grid-cols-2'
  if (count === 3) return 'grid grid-cols-3'
  return ''
})

// Initialize
const initSessions = () => {
  // Check if there are existing sessions in localStorage
  const savedSessions = localStorage.getItem('chat-sessions')
  if (savedSessions) {
    try {
      let loadedSessions: Session[] = JSON.parse(savedSessions)
      
      // Auto-clean logic: Filter out messages that look like mock responses
      loadedSessions = loadedSessions.map(session => ({
        ...session,
        messages: session.messages.filter(msg => 
          !(msg.role === 'assistant' && (
            msg.content.includes('这是小米 MiMo 大模型的模拟回复') || 
            msg.content.includes('平台充值功能于 2026.1.20 正式开放')
          ))
        )
      }))

      sessions.value = loadedSessions
      if (sessions.value.length > 0) {
        // Open first session as card
        openSessionAsCard(sessions.value[0].id)
      } else {
        createNewCard()
      }
    } catch (e) {
      console.error('Failed to load sessions:', e)
      createNewCard()
    }
  } else {
    createNewCard()
  }
}

// Save sessions to localStorage
const saveSessions = () => {
  localStorage.setItem('chat-sessions', JSON.stringify(sessions.value))
}

// Create new session
const createNewSession = () => {
  const newSession: Session = {
    id: 'session-' + Date.now(),
    title: '新会话',
    messages: [],
    createdAt: Date.now()
  }
  sessions.value.unshift(newSession)
  saveSessions()
  return newSession
}

// Create new card
const createNewCard = () => {
  if (activeCards.value.length >= 3) return
  const newSession = createNewSession()
  activeCards.value.push(newSession)
  inputMessages.value[newSession.id] = ''
  isTyping.value[newSession.id] = false
  fullscreenCards.value[newSession.id] = false
}

// Open session as card
const openSessionAsCard = (sessionId: string) => {
  // Check if session is already open
  const existingCard = activeCards.value.find(card => card.id === sessionId)
  if (existingCard) return
  
  if (activeCards.value.length >= 3) return
  
  const session = sessions.value.find(s => s.id === sessionId)
  if (session) {
    activeCards.value.push(session)
    inputMessages.value[session.id] = ''
    isTyping.value[session.id] = false
    fullscreenCards.value[session.id] = false
  }
  showSessionsList.value = false
}

// Close session card
const closeSessionCard = (sessionId: string) => {
  const index = activeCards.value.findIndex(card => card.id === sessionId)
  if (index !== -1) {
    activeCards.value.splice(index, 1)
  }
  showingCardMenu.value = null
}

// Toggle card menu
const toggleCardMenu = (sessionId: string) => {
  if (showingCardMenu.value === sessionId) {
    showingCardMenu.value = null
  } else {
    showingCardMenu.value = sessionId
  }
}

// Toggle fullscreen card
const toggleFullscreenCard = (sessionId: string) => {
  fullscreenCards.value[sessionId] = !fullscreenCards.value[sessionId]
  showingCardMenu.value = null
}

// Switch session
const switchSession = (sessionId: string) => {
  // Not used in card-based system
}

// Delete session
const deleteSession = (sessionId: string) => {
  const index = sessions.value.findIndex(session => session.id === sessionId)
  if (index !== -1) {
    sessions.value.splice(index, 1)
    closeSessionCard(sessionId)
    saveSessions()
  }
}

// Clear current session
const clearCurrentSession = (sessionId: string) => {
  const session = sessions.value.find(s => s.id === sessionId)
  if (session) {
    session.messages = []
    session.lastMessage = undefined
    saveSessions()
  }
  showingCardMenu.value = null
}

// Update session title based on first message
const updateSessionTitle = (sessionId: string, title: string) => {
  const session = sessions.value.find(s => s.id === sessionId)
  if (session && session.title === '新会话') {
    session.title = title
    saveSessions()
  }
}

// Update session last message
const updateSessionLastMessage = (sessionId: string, message: string) => {
  const session = sessions.value.find(s => s.id === sessionId)
  if (session) {
    session.lastMessage = message
    saveSessions()
  }
}

// Send message
const sendMessage = async (sessionId: string) => {
  const content = inputMessages.value[sessionId]?.trim()
  if (!content || isTyping.value[sessionId]) return

  // Get current session
  const session = sessions.value.find(s => s.id === sessionId)
  if (!session) return

  // Add user message
  session.messages.push({ role: 'user', content })
  updateSessionLastMessage(session.id, content)
  if (session.title === '新会话') {
    updateSessionTitle(session.id, content.length > 20 ? content.substring(0, 20) + '...' : content)
  }
  inputMessages.value[session.id] = ''
  isTyping.value[session.id] = true

  try {
    // Build context from previous messages
    const context = session.messages
      .slice(-10) // Keep last 10 messages for context
      .map(msg => `${msg.role === 'user' ? 'User:' : 'Assistant:'} ${msg.content}`)
      .join('\n\n')
    
    const prompt = `${context}\n\nUser: ${content}\nAssistant:`

    // Call Xiaomi MiMo API
    const response = await createMiMoChatTask({
      prompt,
      temperature: 0.7,
      max_tokens: 1000
    })
    
    // Add assistant message
    const assistantContent = response?.data?.content || response?.content || response?.message || '抱歉，未收到有效的回复。'
    session.messages.push({ role: 'assistant', content: assistantContent })
    updateSessionLastMessage(session.id, assistantContent)
  } catch (error: any) {
    console.error('Error calling MiMo API:', error)
    // 向用户展示真实错误信息，便于排查问题
    const errorMessage = error?.response?.data?.error?.message 
      || error?.message 
      || 'API 调用失败，请检查网络连接和配置'
    session.messages.push({ 
      role: 'assistant', 
      content: `⚠️ 错误：${errorMessage}` 
    })
    updateSessionLastMessage(session.id, `错误：${errorMessage}`)
  } finally {
    isTyping.value[session.id] = false
    saveSessions()
  }
}

// Toggle sessions list
const toggleSessionsList = () => {
  showSessionsList.value = !showSessionsList.value
  if (showSessionsList.value) {
    showFunctionList.value = false
    showingCardMenu.value = null
  }
}

// Close sessions list
const closeSessionsList = () => {
  showSessionsList.value = false
}

// Toggle function list
const toggleFunctionList = () => {
  showFunctionList.value = !showFunctionList.value
  if (showFunctionList.value) {
    showSessionsList.value = false
    showingCardMenu.value = null
  }
}

// Close function list
const closeFunctionList = () => {
  showFunctionList.value = false
}

// Initialize
initSessions()
</script>

<style scoped>
/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.2);
}

.dark ::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
}

.dark ::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Cream Blur Gradient Animations */
@keyframes gradient-1 {
  0%, 100% {
    transform: translate(0, 0) scale(1);
    opacity: 0.6;
  }
  25% {
    transform: translate(5%, 5%) scale(1.05);
    opacity: 0.7;
  }
  50% {
    transform: translate(0, 10%) scale(1);
    opacity: 0.6;
  }
  75% {
    transform: translate(-5%, 5%) scale(1.05);
    opacity: 0.7;
  }
}

@keyframes gradient-2 {
  0%, 100% {
    transform: translate(0, 0) scale(1.1);
    opacity: 0.5;
  }
  33% {
    transform: translate(-8%, -3%) scale(1.15);
    opacity: 0.6;
  }
  66% {
    transform: translate(3%, -8%) scale(1.1);
    opacity: 0.5;
  }
}

@keyframes gradient-3 {
  0%, 100% {
    transform: translate(0, 0) scale(1.2);
    opacity: 0.4;
  }
  50% {
    transform: translate(6%, 6%) scale(1.25);
    opacity: 0.5;
  }
}

.animate-gradient-1 {
  animation: gradient-1 8s ease-in-out infinite;
}

.animate-gradient-2 {
  animation: gradient-2 10s ease-in-out infinite;
}

.animate-gradient-3 {
  animation: gradient-3 12s ease-in-out infinite;
}
</style>