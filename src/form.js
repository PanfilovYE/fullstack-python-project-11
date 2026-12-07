import schema from './validation.js'

export const createForm = ({ state, loadFeed }) => {
  const submit = (url) => {
    const currentUrl = url.trim()
    state.form.status = 'loading'
    state.form.errorKey = null

    return schema
      .validate({ url: currentUrl })
      .then(() => {
        if (state.feeds.some((feed) => feed.url === currentUrl)) {
          throw new Error('errors.duplicate')
        }
      })
      .then(() => loadFeed(currentUrl))
      .then(() => {
        state.form.url = ''
        state.form.errorKey = null
        state.form.status = 'success'
      })
      .catch((err) => {
        state.form.errorKey = err.message
        state.form.status = 'error'
      })
  }

  return { submit }
}