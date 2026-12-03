import axios from 'axios'
import parseRss from './parser.js'
import { state } from './view.js'

const PROXY_URL = 'https://allorigins.win'

const loadFeed = (url) => {
  const requestUrl = `${PROXY_URL}?url=${encodeURIComponent(url)}&disableCache=true`
  return axios
    .get(requestUrl)
    .then((response) => parseRss(response.data))
    .then((feedData) => {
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
      }))
      state.feeds.push(feed)
      state.posts.push(...posts)
    })
    .catch((err) => {
      if (err.message === 'errors.parse') {
        throw err
      }
      throw new Error('errors.network')
    })
}

export default loadFeed
