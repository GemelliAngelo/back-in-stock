export const maxRetry = 5
export const maxWaitTime = 1500
export const pageLimit = 10
export const ASfields = [
  'id',
  'email',
  'name',
  'surname',
  'skuId',
  'skuRefId',
  'commercialCode',
  'productUrl',
  'productImageUrl',
  'optin',
  'campaign',
  'tradePolicy',
  'locale',
  'createdAt',
  'notificationSend',
  'sendAt',
  'UtmSource',
  'UtmMedium',
  'UtmCampaign',
]
export const CLEntity = 'CL'
export const CLFields = ['id', 'email', 'userType', 'isNewsletterOptIn']
export const maxDays = 365
export const commercialCode = 'CommercialCode_field'

export const DELAY_MS = 200

export enum SFMC_Event {
  BIS_SINGLE_MAIL = 'back-in-stock-single',
}

export const sessionCookie = 'vtex_session'
