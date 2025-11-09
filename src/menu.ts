import { Menu } from 'electron'
import type { MenuItemConstructorOptions } from 'electron'
import { ViewManager } from './viewManager.js'
import store from './store.js'

export function createMenu(viewManager: ViewManager): Menu {
  const template: MenuItemConstructorOptions[] = [
    {
      label: 'メニュー',
      submenu: [
        {
          label: 'カラムを追加',
          submenu: store.get('sessions').map((sessionName: string) => ({
            label: sessionName,
            click: () => viewManager.addColumn(sessionName),
          })),
        },
        {
          label: 'カラムを削除',
          accelerator: 'CmdOrCtrl+Shift+W',
          click: () => viewManager.removeColumn(),
        },
        {
          label: '再読み込み',
          accelerator: 'CmdOrCtrl+R',
          click: () => viewManager.reloadAll(),
        },
        {
          label: 'トップページへ移動',
          accelerator: 'CmdOrCtrl+Shift+H',
          click: () => viewManager.navigateAllToHome(),
        },
        { type: 'separator' },
        {
          label: 'ズーム',
          submenu: [
            {
              label: '50%',
              click: () => viewManager.setZoom(0.5),
            },
            {
              label: '75%',
              click: () => viewManager.setZoom(0.75),
            },
            {
              label: '100%',
              click: () => viewManager.setZoom(1.0),
            },
            {
              label: '125%',
              click: () => viewManager.setZoom(1.25),
            },
            {
              label: '150%',
              click: () => viewManager.setZoom(1.5),
            },
          ],
        },
      ],
    },
  ]

  return Menu.buildFromTemplate(template)
}
