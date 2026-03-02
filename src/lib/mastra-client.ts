import { MastraClient } from '@mastra/client-js'

export const mastraClient = new MastraClient({
  baseUrl: process.env.MASTRA_SERVER_URL ?? 'http://localhost:4111',
  headers: {
    Authorization: 'Bearer ' + process.env.SIMPLE_AUTH_TOKEN
  }
})
