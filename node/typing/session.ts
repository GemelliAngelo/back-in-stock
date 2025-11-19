export interface SessionResponse {
  id?: string
  namespaces?: {
    public?: {
      accessCode?: {
        value?: string
      }
      utm_campaign?: {
        value?: string
      }
      utm_medium?: {
        value?: string
      }
      utm_source?: {
        value?: string
      }
    }
    profile?: {
      isAuthenticated?: {
        value?: string
      }
      email?: {
        value?: string
      }
    }
  }
}
