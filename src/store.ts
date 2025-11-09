import Store from 'electron-store'

const store = new Store({
  defaults: {
    windowBounds: { width: 1800, height: 900 },
    isMaximized: false,
    sessions: ['account1', 'account2', 'account3', 'account4', 'account5'],
    columns: [{ session: 'account1' }],
  },
})

export default store
