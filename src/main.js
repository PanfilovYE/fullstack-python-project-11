import './style.css'
import { state, subscribe } from './view.js'
import schema from './validation.js'

const form = document.querySelector('#rss-form')
const input = document.querySelector('#url-input')
const feedback = document.querySelector('#feedback')

const render = () => {
  input.value = state.url
  input.classList.toggle('border-red-500', state.error !== null)
  input.classList.toggle('border-gray-300', state.error === null)
  feedback.textContent = state.error ?? ''
  feedback.classList.toggle('text-red-600', state.error !== null)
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
        throw new Error('RSS уже существует')
      }
    })
    .then(() => {
      state.feeds.push(state.url)
      state.url = ''
      state.error = null
      input.focus()
    })
    .catch((err) => {
      state.error = err.message
    })
})

render()
