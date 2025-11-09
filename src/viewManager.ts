import { WebContentsView, BaseWindow, shell } from 'electron'
import store from './store.js'
import config from './config.js'
import { createContextMenu } from './contextMenu.js'
import { openHandler } from './openHandler.js'

export class ViewManager {
  private views: WebContentsView[] = []
  private win: BaseWindow

  constructor(win: BaseWindow) {
    this.win = win
  }

  layoutViews() {
    if (this.views.length === 0) return

    const bounds = this.win.getBounds()
    const viewWidth = Math.floor(bounds.width / this.views.length)
    const height = bounds.height

    this.views.forEach((v, i) => {
      const width =
        i === this.views.length - 1
          ? bounds.width - viewWidth * (this.views.length - 1)
          : viewWidth
      v.setBounds({ x: i * viewWidth, y: 0, width, height })
    })

    store.set('windowBounds', { width: bounds.width, height: bounds.height })
  }

  addColumn(sessionName: string) {
    const prevColumns = store.get('columns')
    const partition = `persist:${sessionName}`

    store.set('columns', [...prevColumns, { session: sessionName }])

    const view = new WebContentsView({
      webPreferences: {
        partition: partition,
      },
    })

    this.win.contentView.addChildView(view)
    view.webContents.loadURL(config.initUrl)

    // 新しいウィンドウの処理設定
    view.webContents.setWindowOpenHandler(({ url }) => {
      return openHandler(url, partition)
    })

    // コンテキストメニューの設定
    createContextMenu(view, partition)

    // this.setupAutoClickNewPosts(view)
    this.views.push(view)
    this.layoutViews()
  }

  removeColumn() {
    if (this.views.length <= 1) return

    const prevColumns = store.get('columns')
    store.set('columns', prevColumns.slice(0, -1))

    const view = this.views.pop()
    if (!view) return

    this.win.contentView.removeChildView(view)
    this.layoutViews()
  }

  initializeViews() {
    const columns = store.get('columns')

    columns.forEach((col) => {
      const partition = `persist:${col.session}`
      const view = new WebContentsView({
        webPreferences: {
          partition: partition,
        },
      })

      this.win.contentView.addChildView(view)
      view.webContents.loadURL(config.initUrl)

      // 新しいウィンドウの処理設定
      view.webContents.setWindowOpenHandler(({ url }) => {
        return openHandler(url, partition)
      })

      // コンテキストメニューの設定
      createContextMenu(view, partition)

      // this.setupAutoClickNewPosts(view)
      this.views.push(view)
    })

    // this.views[0]?.webContents.openDevTools({ mode: 'detach' })
    this.layoutViews()
  }

  reloadAll() {
    this.views.forEach((v) => v.webContents.reload())
  }

  navigateAllToHome() {
    this.views.forEach((v) => v.webContents.loadURL('https://x.com/home'))
  }

  setZoom(factor: number) {
    this.views.forEach((v) => v.webContents.setZoomFactor(factor))
  }

  private setupAutoClickNewPosts(view: WebContentsView) {
    view.webContents.on('did-finish-load', () => {
      // ページが読み込まれた後、定期的に「新しいポストを表示」ボタンをクリック
      view.webContents.executeJavaScript(`
        (function() {
          setInterval(() => {
            // Twitterの「新しいポストを表示」ボタンを探してクリック
            // 複数の可能性のあるセレクタを試す
            const selectors = [
              'div[role="button"][data-testid="pillLabel"]',
              'button[data-testid="pillLabel"]',
              'div[role="button"]:has-text("新しいポスト")',
              'div[role="button"]:has-text("posts")',
              'a[href="/home"]'
            ];
            
            for (const selector of selectors) {
              try {
                const button = document.querySelector(selector);
                if (button && button.textContent && 
                    (button.textContent.includes('ポスト') || 
                     button.textContent.includes('post') ||
                     button.textContent.includes('Show'))) {
                  button.click();
                  console.log('Auto-clicked new posts button');
                  break;
                }
              } catch (e) {
                // セレクタが無効な場合はスキップ
              }
            }
            
            // より汎用的な検索: ARIAラベルやテキストコンテンツで検索
            const buttons = document.querySelectorAll('div[role="button"], button');
            for (const button of buttons) {
              const text = button.textContent || '';
              if (text.match(/\\d+.*ポスト.*表示/) || 
                  text.match(/Show \\d+.*post/i) ||
                  text.match(/\\d+.*new.*post/i)) {
                button.click();
                console.log('Auto-clicked new posts button (text match):', text);
                break;
              }
            }
          }, 3000); // 3秒ごとにチェック
        })();
      `)
    })
  }
}
