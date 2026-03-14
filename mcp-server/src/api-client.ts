const DEFAULT_BASE_URL = 'https://creatorfind.com'

export class CreatorFindClient {
  private baseUrl: string
  private apiKey: string

  constructor(apiKey: string, baseUrl?: string) {
    this.apiKey = apiKey
    this.baseUrl = (baseUrl || DEFAULT_BASE_URL).replace(/\/$/, '')
  }

  private async request(path: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}/api${path}`
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        ...options.headers,
      },
    })

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: res.statusText }))
      throw new Error(error.error || `API error: ${res.status}`)
    }

    return res.json()
  }

  async searchCreators(query: string, page: number = 1) {
    return this.request('/creators/search', {
      method: 'POST',
      body: JSON.stringify({ query, page, pageSize: 10 }),
    })
  }

  async getCreatorProfile(creatorId: string) {
    return this.request(`/creators/${creatorId}`)
  }

  async unlockCreatorContact(creatorId: string) {
    return this.request(`/creators/${creatorId}/unlock`, { method: 'POST' })
  }

  async getCreditBalance() {
    return this.request('/credits/balance')
  }
}
