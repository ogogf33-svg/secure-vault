import sdk from 'matrix-js-sdk'

export function createMatrixClient(homeserverUrl) {
  // Use matrix-js-sdk to create a client wrapper that helps with login flows
  // We return a short-lived client used for login. For full session, use client with startClient.
  const client = sdk.createClient({ baseUrl: homeserverUrl })
  // add helper wrapper methods for convenience
  client.sendTextMessage = async (roomId, text) => {
    return client.sendEvent(roomId, 'm.room.message', { msgtype: 'm.text', body: text })
  }
  return client
}

export async function loginWithPassword(client, userId, password) {
  // matrix-js-sdk login
  const res = await client.login('m.login.password', { user: userId, password })
  // create a new client instance with access token and user id
  const c = sdk.createClient({ baseUrl: client.getHomeserverUrl(), userId: res.user_id, accessToken: res.access_token })
  // copy helper
  c.sendTextMessage = client.sendTextMessage
  return Object.assign(res, { client: c })
}
