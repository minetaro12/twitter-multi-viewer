import {
  BrowserWindow,
  clipboard,
  Menu,
  MenuItem,
  shell,
  type WebContentsView,
} from 'electron'

export function createContextMenu(view: WebContentsView, partition: string) {
  view.webContents.on('context-menu', (event, params) => {
    const menu = new Menu()

    // テキストが選択されている場合、コピーを表示
    if (params.selectionText) {
      menu.append(
        new MenuItem({
          label: 'コピー',
          accelerator: 'CmdOrCtrl+C',
          click: () => {
            clipboard.writeText(params.selectionText)
          },
        }),
      )
    }

    // リンクの場合、リンク関連のメニューを表示
    if (params.linkURL) {
      menu.append(
        new MenuItem({
          label: 'リンクをコピー',
          click: () => {
            clipboard.writeText(params.linkURL)
          },
        }),
      )

      menu.append(
        new MenuItem({
          label: '新しいウィンドウで開く',
          click: () => {
            // 同じセッションで新しいウィンドウを開く
            const newWin = new BrowserWindow({
              width: 1200,
              height: 800,
              webPreferences: {
                partition: partition,
              },
            })
            newWin.loadURL(params.linkURL)
          },
        }),
      )

      menu.append(
        new MenuItem({
          label: '外部ブラウザで開く',
          click: () => {
            shell.openExternal(params.linkURL)
          },
        }),
      )
    }

    // 画像の場合
    if (params.mediaType === 'image') {
      menu.append(
        new MenuItem({
          label: '画像のURLをコピー',
          click: () => {
            clipboard.writeText(params.srcURL)
          },
        }),
      )

      menu.append(
        new MenuItem({
          label: '画像を新しいウィンドウで開く',
          click: () => {
            const newWin = new BrowserWindow({
              width: 800,
              height: 600,
              webPreferences: {
                partition: partition,
              },
            })
            newWin.loadURL(params.srcURL)
          },
        }),
      )

      menu.append(
        new MenuItem({
          label: '画像を外部ブラウザで開く',
          click: () => {
            shell.openExternal(params.srcURL)
          },
        }),
      )

      menu.append(
        new MenuItem({
          label: '画像を保存',
          click: () => {
            view.webContents.downloadURL(params.srcURL)
          },
        }),
      )
    }

    // メニューにアイテムが追加されている場合のみ表示
    if (menu.items.length > 0) {
      menu.popup()
    }
  })
}
