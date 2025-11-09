import { shell, type WindowOpenHandlerResponse } from 'electron'

export function openHandler(
  url: string,
  partition: string,
): WindowOpenHandlerResponse {
  // x.comのリンクの場合は同一セッションで新しいウィンドウを開く
  if (url.includes('x.com') || url.includes('twitter.com')) {
    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        webPreferences: {
          partition: partition,
        },
      },
    }
  }
  // それ以外は外部ブラウザで開く
  shell.openExternal(url)
  return { action: 'deny' }
}
