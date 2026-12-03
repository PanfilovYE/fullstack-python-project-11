import { proxy, subscribe } from 'valtio/vanilla'

export const state = proxy({
  url: '',
  error: null,
  feeds: [],
})

export { subscribe }
