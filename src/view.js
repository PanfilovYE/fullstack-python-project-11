import { proxy, subscribe } from 'valtio/vanilla'

export const state = proxy({
  url: '',
  errorKey: null,
  feeds: [],
  posts: [],
})

export { subscribe }
