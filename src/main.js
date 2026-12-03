import './style.css'
import i18next from './i18n.js'
import { state, subscribe } from './view.js'
import schema from './validation.js'
import loadFeed from './loadFeed.js'
import startUpdater from './updater.js'

const form = document.querySelector('#rss-form')
const input = document.querySelector('#url-input')
const feedback = document.querySelector('#feedback')
const label = document.querySelector('label[for="url-input"]')
const button = document.querySelector('#rss-form button[type="submit"]')
const example = document.querySelector('#rss-form + p')
const title = document.querySelector('h1')
const subtitle = document.querySelector('h1 + p')
const footerText = document.querySelector('footer')
const feedsContainer = document.querySelector('#feeds')
const postsContainer = document.querySelector('#posts')
const modal = document.querySelector('#post-modal')
const modalTitle = document.querySelector('#modal-title')
const modalBody = document.querySelector('[data-test="modal-body"]')
const modalLink = document.querySelector('#modal-link')
const modalCloseBtn = document.querySelector('#modal-close-btn')
const modalCloseX = document.querySelector('#modal-close-x')

const render = () => {
  const isLoading = state.status === 'loading'
  const isError = state.status === 'error'
  const isSuccess = state.status === 'success'

  input.value = state.url
  input.disabled = isLoading
  button.disabled = isLoading
  button.classList.toggle('opacity-50', isLoading)
  button.classList.toggle('cursor-not-allowed', isLoading)

  input.classList.toggle('border-red-500', isError)
  input.classList.toggle('border-gray-300', !isError)

  feedback.classList.remove('text-red-600', 'text-green-500')
  if (isError && state.errorKey) {
    feedback.textContent = i18next.t(state.errorKey)
    feedback.classList.add('text-red-600')
  } else if (isSuccess) {
    feedback.textContent = i18next.t('feedback.success')
    feedback.classList.add('text-green-500')
  } else {
    feedback.textContent = ''
  }
}

const renderStaticTexts = () => {
  title.textContent = i18next.t('header.title')
  subtitle.textContent = i18next.t('header.subtitle')
  label.textContent = i18next.t('form.label')
  input.placeholder = i18next.t('form.placeholder')
  button.textContent = i18next.t('form.button')
  example.textContent = i18next.t('form.example')
  footerText.firstChild.textContent = `${i18next.t('footer.createdBy')} `
  modalLink.textContent = i18next.t('modal.readMore')
  modalCloseBtn.textContent = i18next.t('modal.close')
}

const renderFeeds = () => {
  feedsContainer.innerHTML = ''
  if (state.feeds.length === 0) {
    return
  }

  const feedsTitle = document.createElement('h2')
  feedsTitle.textContent = i18next.t('feeds.title')
  feedsTitle.className = 'text-2xl font-bold mb-4 text-gray-900'
  feedsContainer.append(feedsTitle)

  const list = document.createElement('ul')
  list.className = 'space-y-4'

  state.feeds.forEach((feed) => {
    const li = document.createElement('li')
    li.className = 'bg-white p-4 rounded-lg shadow-sm border border-gray-100'

    const h3 = document.createElement('h3')
    h3.className = 'font-semibold text-gray-900'
    h3.textContent = feed.title

    const p = document.createElement('p')
    p.className = 'text-sm text-gray-600 mt-1'
    p.textContent = feed.description

    li.append(h3, p)
    list.append(li)
  })

  feedsContainer.append(list)
}

const renderPosts = () => {
  postsContainer.innerHTML = ''
  if (state.posts.length === 0) {
    return
  }

  const postsTitle = document.createElement('h2')
  postsTitle.textContent = i18next.t('posts.title')
  postsTitle.className = 'text-2xl font-bold mb-4 text-gray-900'
  postsContainer.append(postsTitle)

  const list = document.createElement('ul')
  list.className = 'space-y-3'

  state.posts.forEach((post) => {
    const isSeen = state.uiState.seenPostIds.includes(post.id)

    const li = document.createElement('li')
    li.className = 'bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex justify-between items-center gap-4'
    li.dataset.seen = String(isSeen)

    const link = document.createElement('a')
    link.href = post.link
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.dataset.seen = String(isSeen)
    link.className = isSeen
      ? 'font-normal text-gray-500 hover:underline'
      : 'font-bold text-indigo-600 hover:underline'
    link.textContent = post.title

    const previewBtn = document.createElement('button')
    previewBtn.type = 'button'
    previewBtn.textContent = i18next.t('posts.previewButton')
    previewBtn.className = 'shrink-0 rounded-md border border-indigo-600 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 cursor-pointer'

    previewBtn.addEventListener('click', () => {
      if (!state.uiState.seenPostIds.includes(post.id)) {
        state.uiState.seenPostIds.push(post.id)
      }
      state.uiState.modalPostId = post.id
    })

    li.append(link, previewBtn)
    list.append(li)
  })

  postsContainer.append(list)
}

const renderModal = () => {
  const { modalPostId } = state.uiState
  if (!modalPostId) {
    if (modal.open) {
      modal.close()
    }
    return
  }

  const post = state.posts.find((item) => item.id === modalPostId)
  if (!post) {
    return
  }

  modalTitle.textContent = post.title
  modalBody.textContent = post.description
  modalLink.href = post.link

  if (!modal.open) {
    modal.showModal()
  }
}

const closeModal = () => {
  state.uiState.modalPostId = null
}

modalCloseBtn.addEventListener('click', closeModal)
modalCloseX.addEventListener('click', closeModal)
modal.addEventListener('close', closeModal)
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeModal()
  }
})

subscribe(state, render)
subscribe(state, renderFeeds)
subscribe(state, renderPosts)
subscribe(state, renderModal)

input.addEventListener('input', (e) => {
  state.url = e.target.value
})

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const currentUrl = state.url.trim()
  state.status = 'loading'
  state.errorKey = null

  schema
    .validate({ url: currentUrl })
    .then(() => {
      if (state.feeds.some((feed) => feed.url === currentUrl)) {
        throw new Error('errors.duplicate')
      }
    })
    .then(() => loadFeed(currentUrl))
    .then(() => {
      state.url = ''
      state.errorKey = null
      state.status = 'success'
      input.focus()
    })
    .catch((err) => {
      state.errorKey = err.message
      state.status = 'error'
    })
})

renderStaticTexts()
render()
startUpdater()
