import axios from 'axios'
import { HttpsProxyAgent } from 'https-proxy-agent'

export const createGoogleAxios = (httpsProxy?: string) => {
  const agent = httpsProxy ? new HttpsProxyAgent(httpsProxy) : undefined
  return axios.create({
    ...(agent ? { httpsAgent: agent, proxy: false } : {}),
  })
}

