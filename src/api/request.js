const BASE_URL = '/api'
const TOKEN_KEY = 'orange_token'

function currentToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

function buildQuery(params) {
  if (!params) return ''
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return
    search.append(key, String(value))
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}

async function request(method, url, { data, params } = {}) {
  const token = currentToken()
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${BASE_URL}${url}${buildQuery(params)}`, {
      method,
      headers,
      body: data === undefined ? undefined : JSON.stringify(data)
    })
  } catch (error) {
    throw new Error('无法连接服务器，请检查后端服务是否已启动')
  }

  let result
  try {
    result = await response.json()
  } catch (error) {
    throw new Error(`服务响应异常（HTTP ${response.status}）`)
  }

  if (result.code !== 200) {
    if (result.code === 401) localStorage.removeItem(TOKEN_KEY)
    throw new Error(result.message || '请求失败')
  }
  return result
}

export function get(url, params) {
  return request('GET', url, { params })
}

export function post(url, data) {
  return request('POST', url, { data })
}

export function put(url, data) {
  return request('PUT', url, { data })
}

export function del(url) {
  return request('DELETE', url)
}

/** 文件上传（multipart/form-data），不强制设置 JSON Content-Type */
export async function upload(url, formData) {
  const token = currentToken()
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  let response
  try {
    response = await fetch(`${BASE_URL}${url}`, {
      method: 'POST',
      headers,
      body: formData
    })
  } catch (error) {
    throw new Error('无法连接服务器，请检查后端服务是否已启动')
  }
  let result
  try {
    result = await response.json()
  } catch (error) {
    throw new Error(`服务响应异常（HTTP ${response.status}）`)
  }
  if (result.code !== 200) {
    if (result.code === 401) localStorage.removeItem(TOKEN_KEY)
    throw new Error(result.message || '上传失败')
  }
  return result
}

/** 下载文件（带 token 的 fetch 流下载），返回 { blob, filename } */
export async function downloadFile(url) {
  const token = currentToken()
  const response = await fetch(`${BASE_URL}${url}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  })
  if (!response.ok) throw new Error('下载失败，请检查权限或稍后重试')
  const disposition = response.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename\*?=(?:UTF-8'')?([^;]+)/i)
  const filename = match ? decodeURIComponent(match[1]) : 'download'
  return { blob: await response.blob(), filename }
}

export { TOKEN_KEY }
