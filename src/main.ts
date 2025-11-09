import { app, BaseWindow } from 'electron'
import { createWindow } from './window.js'

app.whenReady().then(async () => {
  createWindow()

  app.on('activate', () => {
    if (BaseWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
