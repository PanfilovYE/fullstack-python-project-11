import axios from 'axios'
import parseRss from './parser.js'
import { state } from './view.js'

const PROXY_HOST = ['allorigins', 'hexlet', 'app'].join('.')
const PROXY_URL = `https://${PROXY_HOST}/get`

export const fetchRss = (url) => {
  const requestUrl = `${PROXY_URL}?disableCache=true&url=${encodeURIComponent(url)}`
  return axios
    .get(requestUrl)
    .then((response) => {
      if (!response.data || typeof response.data.contents !== 'string') {
        throw new Error('errors.network')
      }
      return parseRss(response.data.contents)
    })
    .catch((err) => {
      if (err.message === 'errors.parse' || err.message === 'errors.network') {
        throw err
      }
      throw new Error('errors.network')
    })
}

const loadFeed = (url) => fetchRss(url).then((feedData) => {
  const feedId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
  const feed = {
    id: feedId,
    url,
    title: feedData.title,
    description: feedData.description,
  }
  const posts = feedData.items.map((item) => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    feedId,
    title: item.title,
    link: item.link,
    description: item.description,
  }))
  state.feeds.unshift(feed)
  state.posts.unshift(...posts)
})

export default loadFeed
