import { proxy, subscribe } from 'valtio/vanilla'

export const state = proxy({
  url: '',
  status: 'idle', // 'idle' | 'loading' | 'success' | 'error'
  errorKey: null,
  feeds: [],
  posts: [],
})

export { subscribe }
