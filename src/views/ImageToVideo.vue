<template>
  <div class="h-full relative bg-black text-white overflow-hidden font-sans selection:bg-white/20">
    
    <!-- Background Video (Empty State) -->
    <video 
      v-if="tasks.length === 0"
      src="/Cat.mp4"
      class="absolute inset-0 w-full h-full object-cover z-0 opacity-100"
      autoplay loop muted playsinline
    ></video>
    
    <!-- Background Overlay (Empty State) -->
    <div v-if="tasks.length === 0" class="absolute inset-0 bg-black/40 z-0"></div>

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

    <!-- Background Grid Area -->
    <div class="absolute inset-0 p-4 pb-32 pt-24 transition-all duration-500 ease-out z-10" :class="{'pointer-events-none': tasks.length === 0}">
      
      <!-- Empty State -->
      <div v-if="tasks.length === 0"></div>

      <!-- Video Grid -->
      <div v-else class="w-full h-full grid gap-4 transition-all duration-500 ease-in-out"
           :class="gridClass">
        <div v-for="(task, index) in activeTasks" :key="task.id" 
             class="relative group rounded-3xl overflow-hidden bg-neutral-900 border border-white/5 shadow-2xl transition-all duration-300"
             :class="{'col-span-2': activeTasks.length === 3 && index === 2}"
        >
          <!-- Content -->
          <div class="absolute inset-0 flex items-center justify-center bg-black">
             <video v-if="task.status === 'SUCCEEDED'" 
                    :src="task.videoUrl" 
                    class="w-full h-full object-contain bg-black" 
                    autoplay loop muted playsinline controls
             ></video>

             <div v-else-if="['PENDING', 'RUNNING', 'Submitting'].includes(task.status)" class="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900/80 backdrop-blur-sm z-10">
                <div class="relative w-12 h-12 mb-4">
                  <n-spin size="large" stroke="white" />
                </div>
                <div class="text-white/80 font-medium tracking-wide text-sm animate-pulse">
                  {{ task.status === 'Submitting' ? '提交中...' : '生成中...' }}
                </div>
                <div class="mt-2 px-2 py-0.5 bg-white/10 rounded text-[10px] text-white/50 font-mono">
                  {{ task.resolution }}
                </div>
             </div>

             <div v-else-if="task.status === 'FAILED'" class="flex flex-col items-center justify-center text-red-400 p-6 text-center">
                <svg class="w-8 h-8 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <div class="font-medium text-sm">生成失败</div>
                <div class="text-xs mt-1 text-white/30">{{ task.error }}</div>
             </div>

             <!-- Image Preview -->
             <img v-if="task.imgUrl && task.status !== 'SUCCEEDED'" :src="task.imgUrl" class="absolute inset-0 w-full h-full object-cover opacity-20 blur-xl scale-110" />
             <img v-if="task.imgUrl && task.status !== 'SUCCEEDED'" :src="task.imgUrl" class="absolute inset-0 w-full h-full object-contain opacity-40" />
          </div>

          <!-- Hover Overlay -->
          <div class="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex flex-col justify-start p-6">
            <div class="transform -translate-y-2 group-hover:translate-y-0 transition-transform duration-300 pr-10">
               <p 
                  @click.stop="copyPrompt(task.prompt)" 
                  class="text-white text-sm font-medium line-clamp-2 drop-shadow-md cursor-pointer hover:text-white/80 active:scale-95 transition-all pointer-events-auto"
                  title="点击复制提示词"
               >
                  {{ task.prompt }}
               </p>
               <div class="flex items-center gap-2 mt-2">
                  <span class="bg-white/10 backdrop-blur-md px-2 py-0.5 rounded text-[10px] text-white/70 border border-white/5">
                    {{
                      task.model?.startsWith('veo') ? (task.model === 'veo3.1fast' ? 'Veo Fast' : 'Veo') :
                      task.model === 'wan2.6-i2v-flash' ? '快速版' : '专业版'
                    }}
                  </span>
                  <button v-if="task.status === 'SUCCEEDED'" @click.stop="downloadVideo(task.videoUrl!, task.id)" class="pointer-events-auto bg-white/20 hover:bg-white/30 backdrop-blur-md text-white px-3 py-1 rounded text-xs flex items-center gap-1 transition-colors">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    <span>保存</span>
                  </button>
               </div>
            </div>
          </div>
          
          <!-- Close Button -->
          <button @click.stop="removeTask(task.id)" class="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-black/40 hover:bg-white/10 backdrop-blur-md rounded-full text-white/70 hover:text-white transition-all z-20 cursor-pointer pointer-events-auto border border-white/5">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Gradient Overlay -->
    <div class="absolute bottom-0 left-0 right-0 h-[33vh] bg-gradient-to-t from-black via-black/60 to-transparent pointer-events-none z-40"></div>

    <!-- Floating Dock -->
    <div class="absolute bottom-8 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <div class="w-full max-w-3xl pointer-events-auto animate-in slide-in-from-bottom-4 duration-500 fade-in">
        <div class="bg-white/40 backdrop-blur-2xl border border-white/40 rounded-[2rem] p-2 shadow-2xl shadow-black/5 flex items-center gap-2 transition-all hover:bg-white/60">
          
          <!-- Image Upload Trigger -->
          <div class="relative shrink-0 group flex flex-col items-center justify-end">
             <!-- Floating Thumbnails (Bubbles) -->
             <div v-if="images.length > 0" class="absolute bottom-full mb-3 flex gap-2 left-0 z-10">
                <div v-for="(img, index) in images" :key="index" class="relative w-16 h-16 rounded-xl border border-white/40 shadow-lg overflow-hidden bg-white/40 backdrop-blur-2xl group/img animate-in zoom-in duration-300">
                   <img :src="img" class="w-full h-full object-cover opacity-90" />
                   <div class="absolute inset-0 bg-white/10 pointer-events-none"></div>
                   <!-- Badge -->
                  <div class="absolute bottom-0 left-0 right-0 bg-white/80 text-[10px] text-neutral-900 text-center py-0.5 backdrop-blur-md">
                     {{ index === 0 ? '首帧' : '尾帧' }}
                  </div>
                  <!-- Close Button -->
                  <button @click.stop="removeImage(index)" class="absolute top-1 right-1 w-4 h-4 bg-black/10 hover:bg-red-500 text-neutral-600 hover:text-white rounded-full flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-all scale-90 hover:scale-105 backdrop-blur-sm border border-white/20">
                     <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
               </div>
            </div>

            <!-- Main Button -->
            <div 
               @click="handleImageClick"
               class="w-12 h-12 rounded-full bg-black/5 hover:bg-black/10 active:scale-95 border border-white/10 flex items-center justify-center overflow-hidden cursor-pointer transition-all duration-300 relative hover:shadow-inner"
            >
               <svg class="w-5 h-5 text-white drop-shadow-md group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
               
               <!-- Plus Icon overlay if < 2 -->
               <div v-if="images.length < 2" class="absolute bottom-2.5 right-2.5 w-2.5 h-2.5 bg-white/20 rounded-full flex items-center justify-center pointer-events-none backdrop-blur-sm">
                  <svg class="w-1.5 h-1.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
               </div>

               <input ref="fileInput" type="file" accept="image/*" @change="onFileChange" class="hidden" />
            </div>
         </div>

         <!-- Text Input -->
         <div class="flex-1 min-w-0">
            <input 
               v-model="prompt"
               type="text"
               placeholder="描述您的视频画面..."
               class="w-full bg-transparent text-white px-3 py-2 outline-none placeholder-white/70 text-base focus:placeholder-white/50 transition-colors drop-shadow-md"
               @keydown.enter.prevent="handleEnter"
            />
         </div>

          <!-- Controls Group -->
          <div class="flex items-center gap-2 pr-1">
             
             <!-- Sequential Gen Link -->
             <router-link to="/sequential" class="w-10 h-10 rounded-full bg-black/5 hover:bg-black/10 active:scale-95 border border-white/10 text-white hover:text-white/80 transition-all flex items-center justify-center hover:shadow-sm group" title="顺序生成">
                <svg class="w-5 h-5 drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
             </router-link>

             <!-- Settings Button -->
             <n-popover trigger="click" placement="top" :raw="true" :show-arrow="false" style="padding: 0; background: transparent; box-shadow: none;" @update:show="(val) => !val && (settingsMenu = 'main')">
                <template #trigger>
                  <button class="w-10 h-10 rounded-full bg-black/5 hover:bg-black/10 active:scale-95 border border-white/10 text-white hover:text-white/80 transition-all flex items-center justify-center hover:shadow-sm group">
                     <svg class="w-5 h-5 transition-transform group-hover:rotate-45 drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                  </button>
               </template>
               <div class="w-64 bg-white/70 backdrop-blur-xl border border-white/40 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 origin-bottom">
                  
                  <!-- Main Menu -->
                   <div v-if="settingsMenu === 'main'" class="flex flex-col py-1 animate-in slide-in-from-left-4 fade-in duration-200">
                      <div class="px-4 py-2 text-xs text-neutral-500 uppercase tracking-wider">设置</div>
                      
                      <!-- Model Item -->
                      <button @click="settingsMenu = 'model'" class="flex items-center justify-between px-4 py-3 hover:bg-black/5 transition-colors group">
                         <div class="flex items-center gap-3">
                            <svg class="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                            <span class="text-sm text-neutral-900">模型</span>
                         </div>
                         <div class="flex items-center gap-1">
                            <span class="text-xs text-neutral-600">
                              {{ 
                                model === 'wan2.6-i2v-flash' ? 'Wan 快速版' : 
                                model === 'wan2.6-i2v' ? 'Wan 专业版' :
                                model === 'veo3.1' ? 'Veo 3.1' :
                                model === 'veo3.1fast' ? 'Veo 3.1 Fast' : model
                              }}
                            </span>
                            <svg class="w-3 h-3 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                         </div>
                      </button>

                      <!-- Duration Item -->
                      <button @click="settingsMenu = 'duration'" class="flex items-center justify-between px-4 py-3 hover:bg-black/5 transition-colors group">
                         <div class="flex items-center gap-3">
                            <svg class="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            <span class="text-sm text-neutral-900">时长</span>
                         </div>
                         <div class="flex items-center gap-1">
                            <span class="text-xs text-neutral-600">{{ duration }}秒</span>
                            <svg class="w-3 h-3 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                         </div>
                      </button>

                      <!-- Resolution Item -->
                      <button @click="settingsMenu = 'resolution'" class="flex items-center justify-between px-4 py-3 hover:bg-black/5 transition-colors group">
                         <div class="flex items-center gap-3">
                            <svg class="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            <span class="text-sm text-neutral-900">分辨率</span>
                         </div>
                         <div class="flex items-center gap-1">
                            <span class="text-xs text-neutral-600">{{ resolution }}</span>
                            <svg class="w-3 h-3 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                         </div>
                      </button>

                      <!-- Audio Item -->
                      <button v-if="model.startsWith('veo')" @click="settingsMenu = 'audio'" class="flex items-center justify-between px-4 py-3 hover:bg-black/5 transition-colors group">
                         <div class="flex items-center gap-3">
                            <svg class="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5L6 9H2v6h4l5 4V5z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.54 8.46a5 5 0 010 7.07"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.07 4.93a10 10 0 010 14.14"></path></svg>
                            <span class="text-sm text-neutral-900">声音</span>
                         </div>
                         <div class="flex items-center gap-1">
                            <span class="text-xs text-neutral-600">{{ generateAudio ? '生成' : '不生成' }}</span>
                            <svg class="w-3 h-3 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                         </div>
                      </button>

                      <!-- Count Item -->
                      <button @click="settingsMenu = 'count'" class="flex items-center justify-between px-4 py-3 hover:bg-black/5 transition-colors group">
                         <div class="flex items-center gap-3">
                            <svg class="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"></path></svg>
                            <span class="text-sm text-neutral-900">生成数量</span>
                         </div>
                         <div class="flex items-center gap-1">
                            <span class="text-xs text-neutral-600">{{ generationCount }}次</span>
                            <svg class="w-3 h-3 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                         </div>
                      </button>
                   </div>

                   <!-- Sub Menus -->
                   <div v-else class="flex flex-col animate-in slide-in-from-right-4 fade-in duration-200">
                      <!-- Header -->
                      <div class="flex items-center px-2 py-2 border-b border-black/5">
                         <button @click="settingsMenu = 'main'" class="p-1 rounded-full hover:bg-black/5 text-neutral-600 hover:text-neutral-900 transition-colors">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
                         </button>
                         <span class="ml-2 text-sm text-neutral-900">
                            {{ settingsMenu === 'model' ? '选择模型' : settingsMenu === 'duration' ? '选择时长' : settingsMenu === 'resolution' ? '选择分辨率' : settingsMenu === 'audio' ? '声音' : '生成数量' }}
                         </span>
                      </div>

                      <!-- Model Options -->
                      <div v-if="settingsMenu === 'model'" class="p-1">
                         <button @click="model = 'wan2.6-i2v-flash'; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': model === 'wan2.6-i2v-flash'}">
                            <span>Wan 快速版</span>
                            <svg v-if="model === 'wan2.6-i2v-flash'" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                         <button @click="model = 'wan2.6-i2v'; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': model === 'wan2.6-i2v'}">
                            <span>Wan 专业版</span>
                            <svg v-if="model === 'wan2.6-i2v'" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                         <div class="h-px bg-black/5 my-1 mx-2"></div>
                         <button @click="model = 'veo3.1'; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': model === 'veo3.1'}">
                            <span>Veo 3.1</span>
                            <svg v-if="model === 'veo3.1'" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                         <button @click="model = 'veo3.1fast'; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': model === 'veo3.1fast'}">
                            <span>Veo 3.1 Fast</span>
                            <svg v-if="model === 'veo3.1fast'" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                      </div>

                      <!-- Duration Options -->
                      <div v-if="settingsMenu === 'duration'" class="p-1">
                         <button 
                            v-for="d in availableDurations" 
                            :key="d"
                            @click="duration = d; settingsMenu = 'main'" 
                            class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" 
                            :class="{'text-neutral-900 bg-black/10': duration === d}"
                         >
                            <span>{{ d }}秒</span>
                            <svg v-if="duration === d" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                      </div>

                      <!-- Resolution Options -->
                      <div v-if="settingsMenu === 'resolution'" class="p-1">
                         <button @click="resolution = '720P'; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': resolution === '720P'}">
                            <span>720P</span>
                            <svg v-if="resolution === '720P'" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                         <button @click="resolution = '1080P'; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': resolution === '1080P'}">
                            <span>1080P</span>
                            <svg v-if="resolution === '1080P'" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                         <button v-if="model.startsWith('veo')" @click="resolution = '4K'; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': resolution === '4K'}">
                            <span>4K</span>
                            <svg v-if="resolution === '4K'" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                      </div>

                      <!-- Audio Options -->
                      <div v-if="settingsMenu === 'audio'" class="p-1">
                         <button @click="generateAudio = true; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': generateAudio === true}">
                            <span>生成声音</span>
                            <svg v-if="generateAudio === true" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                         <button @click="generateAudio = false; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': generateAudio === false}">
                            <span>不生成声音</span>
                            <svg v-if="generateAudio === false" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                      </div>

                      <!-- Count Options -->
                      <div v-if="settingsMenu === 'count'" class="p-1">
                         <button v-for="n in 4" :key="n" @click="generationCount = n; settingsMenu = 'main'" class="w-full text-left px-3 py-2 rounded-lg text-sm text-neutral-800 hover:bg-black/5 hover:text-neutral-900 transition-colors flex items-center justify-between" :class="{'text-neutral-900 bg-black/10': generationCount === n}">
                            <span>{{ n }}次</span>
                            <svg v-if="generationCount === n" class="w-4 h-4 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                         </button>
                      </div>
                   </div>
                </div>
             </n-popover>

             <!-- Submit Button -->
             <button 
                @click="submitTask"
                :disabled="!prompt || creating || activeTasks.length >= 4 || (!imgUrl && !model.startsWith('veo'))"
                class="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg active:scale-90"
                :class="(!prompt || creating || activeTasks.length >= 4 || (!imgUrl && !model.startsWith('veo'))) ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed' : 'bg-black text-white hover:scale-105 hover:shadow-xl hover:bg-neutral-800'"
             >
                <n-spin v-if="creating" size="small" stroke="white" />
                <svg v-else class="w-5 h-5 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M12 5l7 7-7 7"></path></svg>
             </button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
import { NSpin, NPopover, useMessage } from 'naive-ui'
import { createWanI2VTask, getWanTask, createVertexTask } from '../api'
import { useSettingsStore } from '../store/settings'

const settingsStore = useSettingsStore()
const message = useMessage()

// --- State ---
interface Task {
  id: string
  status: 'Submitting' | 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'UNKNOWN'
  prompt: string
  imgUrl?: string
  videoUrl?: string
  error?: string
  model?: string
  resolution?: string
  duration?: number
}

const tasks = ref<Task[]>([])
const creating = ref(false)

// Input State
const model = ref('wan2.6-i2v-flash')
const imgUrl = ref('')
const images = ref<string[]>([])
const prompt = ref('')
const resolution = ref<'720P' | '1080P' | '4K'>('720P')
const duration = ref<number>(5)
const generationCount = ref<number>(1)
const generateAudio = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const settingsMenu = ref<'main' | 'model' | 'duration' | 'resolution' | 'audio' | 'count'>('main')

// --- Computed ---
const runningTasksCount = computed(() => {
  return tasks.value.filter(t => ['Submitting', 'PENDING', 'RUNNING'].includes(t.status)).length
})

const activeTasks = computed(() => {
  // Always show the last 4 tasks (Sora style history/grid)
  return tasks.value.slice(-4)
})

const gridClass = computed(() => {
  const count = activeTasks.value.length
  switch (count) {
    case 1: return 'grid-cols-1 grid-rows-1'
    case 2: return 'grid-cols-2 grid-rows-1'
    case 3: return 'grid-cols-2 grid-rows-2' // Third item spans 2 cols
    case 4: return 'grid-cols-2 grid-rows-2'
    default: return 'grid-cols-1'
  }
})

const defaultDuration = computed(() => {
  if (model.value.startsWith('veo')) {
    return 8
  }
  return 5
})

const availableDurations = computed(() => {
  if (model.value.startsWith('veo')) {
    return [4, 6, 8]
  }
  if (model.value === 'wan2.6-i2v') {
    return [5, 10, 15]
  }
  if (model.value === 'wan2.6-i2v-flash') {
    return Array.from({ length: 14 }, (_, i) => i + 2)
  }
  return [5]
})

watch(model, () => {
  if (!availableDurations.value.includes(duration.value)) {
    duration.value = defaultDuration.value
  }
  if (!model.value.startsWith('veo') && resolution.value === '4K') {
    resolution.value = '720P'
  }
})

// --- Actions ---

const handleEnter = (e: KeyboardEvent) => {
  if (!e.shiftKey) {
    submitTask()
  }
}

const handleImageClick = () => {
  if (images.value.length >= 2) {
    images.value = []
    imgUrl.value = ''
  } else {
    fileInput.value?.click()
  }
}

const removeImage = (index: number) => {
  images.value.splice(index, 1)
  if (images.value.length > 0) {
    imgUrl.value = images.value[0]
  } else {
    imgUrl.value = ''
  }
}

const removeTask = (id: string) => {
  const idx = tasks.value.findIndex(t => t.id === id)
  if (idx !== -1) {
    tasks.value.splice(idx, 1)
  }
}

const onFileChange = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsDataURL(file)
  })

  images.value.push(dataUrl)
  // Sync first image to imgUrl for API compatibility
  if (images.value.length === 1) {
    imgUrl.value = dataUrl
  }
  
  // Clear input value to allow selecting the same file again
  input.value = ''
}

const submitTask = async () => {
  const currentPrompt = prompt.value.trim()
  if (!currentPrompt || creating.value) return

  const isVeo = model.value.startsWith('veo')
  if (!isVeo && !imgUrl.value) return
  
  if (runningTasksCount.value + generationCount.value > 4) {
    message.warning('最多同时进行4个任务，当前队列空闲不足')
    return
  }

  creating.value = true
  
  // Capture current inputs
  const currentImg = imgUrl.value
  const currentModel = model.value
  const currentRes = resolution.value
  const currentDuration = duration.value
  const count = generationCount.value
  const currentGenerateAudio = generateAudio.value
  const currentImages = [...images.value]

  // Clear inputs
  // imgUrl.value = ''
  // images.value = []
  prompt.value = ''

  const submissions = Array.from({ length: count }).map(async (_, index) => {
    const tempId = 'temp-' + Date.now() + '-' + index
    const newTask: Task = {
      id: tempId,
      status: 'Submitting',
      prompt: currentPrompt,
      imgUrl: currentImg || undefined,
      model: currentModel,
      resolution: currentRes,
      duration: currentDuration
    }
    tasks.value.push(newTask)

    try {
      const seed = Math.floor(Math.random() * 2147483647)
      let data

      if (currentModel.startsWith('veo')) {
        data = await createVertexTask({
          model: currentModel,
          prompt: currentPrompt,
          ...(currentImages[0] ? { img_url: currentImages[0] } : {}),
          ...(currentImages[1] ? { end_img_url: currentImages[1] } : {}),
          generate_audio: currentGenerateAudio,
          resolution: currentRes,
          duration: currentDuration,
          seed: seed
        })
      } else {
        data = await createWanI2VTask({
          model: currentModel,
          prompt: currentPrompt,
          img_url: currentImg,
          resolution: currentRes,
          duration: currentDuration,
          shot_type: 'single',
          prompt_extend: true,
          seed: seed
        }, settingsStore.apiKey)
      }

      const realId = data?.output?.task_id ?? data?.task_id
      if (realId) {
        const target = tasks.value.find(t => t.id === tempId)
        if (target) {
          target.id = realId
          if (data.task_status === 'SUCCEEDED') {
            target.status = 'SUCCEEDED'
            target.videoUrl = data.output?.video_url
          } else {
            target.status = 'PENDING'
          }
        }
      } else {
        throw new Error(data?.message || '获取任务 ID 失败')
      }
    } catch (e: any) {
      const target = tasks.value.find(t => t.id === tempId)
      if (target) {
        target.status = 'FAILED'
        target.error = e.response?.data?.message || e.message || '提交失败'
      }
      // message.error('提交失败: ' + (e.message || '未知错误')) 
    }
  })

  try {
    await Promise.all(submissions)
  } finally {
    creating.value = false
  }
}

const downloadVideo = (url: string, id: string) => {
  const a = document.createElement('a')
  a.href = url
  a.download = `wan-video-${id}.mp4`
  a.target = '_blank'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

const copyPrompt = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    message.success('提示词已复制')
  } catch (err) {
    message.error('复制失败')
  }
}

// --- Polling ---
let pollTimer: number | null = null

const checkTasks = async () => {
  const processingTasks = tasks.value.filter(t => ['PENDING', 'RUNNING', 'Submitting'].includes(t.status) && !t.id.startsWith('temp-'))
  if (processingTasks.length === 0) return

  for (const task of processingTasks) {
    try {
      const res = await getWanTask(task.id, settingsStore.apiKey)
      const status = res?.output?.task_status ?? res?.task_status ?? 'UNKNOWN'
      
      task.status = status
      
      if (status === 'SUCCEEDED') {
        task.videoUrl = res?.output?.video_url ?? res?.output?.video_url_list?.[0]
      } else if (status === 'FAILED') {
        task.error = res?.output?.message || 'Generation Failed'
      }
    } catch (e) {
      console.error(`Failed to poll task ${task.id}`, e)
    }
  }
}

onMounted(() => {
  pollTimer = window.setInterval(checkTasks, 3000)
})

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
})
</script>

<style scoped>
/* Custom Scrollbar hide */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

video {
  width: 100%;
  height: 100%;
}
</style>
