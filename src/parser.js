const parseRss = (xmlString) => {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlString, 'application/xml')

  const parserError = doc.querySelector('parsererror')
  if (parserError) {
    throw new Error('errors.parse')
  }

  const channel = doc.querySelector('channel')
  if (!channel) {
    throw new Error('errors.parse')
  }

  const title = channel.querySelector('title')?.textContent?.trim() ?? ''
  const description = channel.querySelector('description')?.textContent?.trim() ?? ''

  const items = Array.from(channel.querySelectorAll('item')).map((item) => ({
    title: item.querySelector('title')?.textContent?.trim() ?? '',
    link: item.querySelector('link')?.textContent?.trim() ?? '',
    description: item.querySelector('description')?.textContent?.trim() ?? '',
  }))

  return { title, description, items }
}

export default parseRss
