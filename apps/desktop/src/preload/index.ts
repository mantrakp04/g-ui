import { contextBridge, ipcRenderer } from 'electron'
import { exposeElectronTRPC } from 'electron-trpc-experimental/preload'

process.once('loaded', () => {
  exposeElectronTRPC()
})

const api = {
  platform: process.platform,
  ping: () => ipcRenderer.invoke('ping')
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
