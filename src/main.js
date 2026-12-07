import './style.css'
import init from './init.js'
import { createView } from './view.js'
import { createForm } from './form.js'
import { createLoadFeed } from './loadFeed.js'
import startUpdater from './updater.js'

const { state, i18n } = init()

const loadFeed = createLoadFeed(state)
const form = createForm({ state, loadFeed })
const view = createView({ state, i18n })

view.start(form.submit)
startUpdater(state)