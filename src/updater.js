import { fetchRss } from './loadFeed.js'
import { state } from './view.js'

const UPDATE_INTERVAL = 5000

const checkFeedUpdates = (feed) => fetchRss(feed.url)
  .then((feedData) => {
    const existingLinks = new Set(
      state.posts
        .filter((post) => post.feedId === feed.id)
        .map((post) => post.link),
    )

    const newPosts = feedData.items
      .filter((item) => !existingLinks.has(item.link))
      .map((item) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        feedId: feed.id,
        title: item.title,
        link: item.link,
        description: item.description,
      }))

    if (newPosts.length > 0) {
      state.posts.unshift(...newPosts)
    }
  })
  .catch(() => {
    // Игнорируем сетевые сбои при фоновой проверке, чтобы не ломать цикл
  })

const startUpdater = () => {
  const poll = () => {
    const promises = state.feeds.map((feed) => checkFeedUpdates(feed))

    Promise.allSettled(promises).finally(() => {
      setTimeout(poll, UPDATE_INTERVAL)
    })
  }

  setTimeout(poll, UPDATE_INTERVAL)
}

export default startUpdater
