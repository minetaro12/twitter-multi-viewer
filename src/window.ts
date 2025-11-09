import { BaseWindow, Menu } from 'electron'
import store from './store.js'
import { ViewManager } from './viewManager.js'
import { createMenu } from './menu.js'

export function createWindow(): BaseWindow {
  const win = new BaseWindow({
    width: store.get('windowBounds.width'),
    height: store.get('windowBounds.height'),
    backgroundColor: '#222',
    title: 'Twitter Multi Viewer',
  })

  if (store.get('isMaximized')) win.maximize()

  const viewManager = new ViewManager(win)
  viewManager.initializeViews()

  const menu = createMenu(viewManager)
  Menu.setApplicationMenu(menu)

  win.on('resize', () => viewManager.layoutViews())

  win.on('maximize', () => {
    store.set('isMaximized', true)
  })

  win.on('unmaximize', () => {
    store.set('isMaximized', false)
  })

  return win
}
