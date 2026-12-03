import './style.css'
import i18next from './i18n.js'
import { state, subscribe } from './view.js'
import schema from './validation.js'
import loadFeed from './loadFeed.js'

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

const render = () => {
  input.value = state.url
  input.classList.toggle('border-red-500', state.errorKey !== null)
  input.classList.toggle('border-gray-300', state.errorKey === null)

  const errorText = state.errorKey ? i18next.t(state.errorKey) : ''
  feedback.textContent = errorText
  feedback.classList.toggle('text-red-600', state.errorKey !== null)
}

const renderStaticTexts = () => {
  title.textContent = i18next.t('header.title')
  subtitle.textContent = i18next.t('header.subtitle')
  label.textContent = i18next.t('form.label')
  input.placeholder = i18next.t('form.placeholder')
  button.textContent = i18next.t('form.button')
  example.textContent = i18next.t('form.example')
  footerText.firstChild.textContent = `${i18next.t('footer.createdBy')} `

  const feedsTitle = document.createElement('h2')
  feedsTitle.textContent = i18next.t('feeds.title')
  feedsTitle.className = 'text-xl font-semibold mb-4 text-gray-900'
  feedsContainer.prepend(feedsTitle)

  const postsTitle = document.createElement('h2')
  postsTitle.textContent = i18next.t('posts.title')
  postsTitle.className = 'text-xl font-semibold mb-4 text-gray-900'
  postsContainer.prepend(postsTitle)
}

const renderFeeds = () => {
  const existingItems = feedsContainer.querySelectorAll('.feed-item')
  existingItems.forEach((el) => el.remove())

  state.feeds.forEach((feed) => {
    const div = document.createElement('div')
    div.className = 'feed-item mb-4'
    div.innerHTML = `
      <h3 class="font-semibold text-gray-900">${feed.title}</h3>
      <p class="text-sm text-gray-600">${feed.description}</p>
    `
    feedsContainer.append(div)
  })
}

const renderPosts = () => {
  const existingItems = postsContainer.querySelectorAll('.post-item')
  existingItems.forEach((el) => el.remove())

  state.posts.forEach((post) => {
    const li = document.createElement('li')
    li.className = 'post-item mb-2'
    li.innerHTML = `<a href="${post.link}" target="_blank" rel="noopener noreferrer" class="text-indigo-600 hover:underline">${post.title}</a>`
    postsContainer.append(li)
  })
}

subscribe(state, render)
subscribe(state, renderFeeds)
subscribe(state, renderPosts)

input.addEventListener('input', (e) => {
  state.url = e.target.value
})

form.addEventListener('submit', (e) => {
  e.preventDefault()

  schema
    .validate({ url: state.url })
    .then(() => {
      if (state.feeds.some((feed) => feed.url === state.url)) {
        throw new Error('errors.duplicate')
      }
    })
    .then(() => loadFeed(state.url))
    .then(() => {
      state.url = ''
      state.errorKey = null
      input.focus()
    })
    .catch((err) => {
      state.errorKey = err.message
    })
})

renderStaticTexts()
render()
