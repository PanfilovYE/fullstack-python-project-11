import axios from 'axios'
import parseRss from './parser.js'
import { state } from './view.js'

const PROXY_URL = 'https://allorigins.win'

export const fetchRss = (url) => {
  const requestUrl = `${PROXY_URL}?url=${encodeURIComponent(url)}&disableCache=true`
  return axios
    .get(requestUrl, { timeout: 10000 })
    .then((response) => parseRss(response.data))
    .catch((err) => {
      if (err.message === 'errors.parse') {
        throw err
      }
      throw new Error('errors.network')
    })
}

const loadFeed = (url) => fetchRss(url).then((feedData) => {
  const feedId = crypto.randomUUID()
  const feed = {
    id: feedId,
    url,
    title: feedData.title,
    description: feedData.description,
  }
  const posts = feedData.items.map((item) => ({
    id: crypto.randomUUID(),
    feedId,
    title: item.title,
    link: item.link,
    description: item.description,
  }))
  state.feeds.unshift(feed)
  state.posts.unshift(...posts)
})

export default loadFeed
