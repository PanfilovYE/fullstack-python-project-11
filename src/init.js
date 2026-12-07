import i18next from 'i18next'
import { proxy } from 'valtio/vanilla'
import ru from './locales/ru.js'

const createI18n = () => {
  const i18n = i18next.createInstance()
  i18n.init({
    lng: 'ru',
    fallbackLng: 'ru',
    resources: { ru },
  })
  return i18n
}

const createState = () => proxy({
  form: {
    url: '',
    status: 'idle',
    errorKey: null,
  },
  feeds: [],
  posts: [],
  ui: {
    seenPostIds: new Set(),
    modalPostId: null,
  },
})

const init = () => {
  const i18n = createI18n()
  const state = createState()
  return { i18n, state }
}

export default init