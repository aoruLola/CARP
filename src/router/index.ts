import { createRouter, createWebHistory } from 'vue-router'
import ImageToVideo from '../views/ImageToVideo.vue'
import SequentialGeneration from '../views/SequentialGeneration.vue'
import SegmentsToVeo from '../views/SegmentsToVeo.vue'
import Chat from '../views/Chat.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/i2v'
    },
    {
      path: '/i2v',
      name: 'i2v',
      component: ImageToVideo
    },
    {
      path: '/sequential',
      name: 'sequential',
      component: SequentialGeneration
    },
    {
      path: '/sequential-veo',
      name: 'sequential-veo',
      component: SegmentsToVeo
    },
    {
      path: '/chat',
      name: 'chat',
      component: Chat
    }
  ]
})

export default router
