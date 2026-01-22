import { createRouter, createWebHistory } from 'vue-router'
import ImageToVideo from '../views/ImageToVideo.vue'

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
    }
  ]
})

export default router
