import './style.css'
import i18next from './i18n.js'
import { state, subscribe } from './view.js'
import schema from './validation.js'

const form = document.querySelector('#rss-form')
const input = document.querySelector('#url-input')
const feedback = document.querySelector('#feedback')
const label = document.querySelector('label[for="url-input"]')
const button = document.querySelector('#rss-form button[type="submit"]')
const example = document.querySelector('#rss-form + p')
const title = document.querySelector('h1')
const subtitle = document.querySelector('h1 + p')
const footerText = document.querySelector('footer')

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
}

subscribe(state, render)

input.addEventListener('input', (e) => {
  state.url = e.target.value
})

form.addEventListener('submit', (e) => {
  e.preventDefault()

  schema
    .validate({ url: state.url })
    .then(() => {
      if (state.feeds.includes(state.url)) {
        throw new Error('errors.duplicate')
      }
    })
    .then(() => {
      state.feeds.push(state.url)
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
