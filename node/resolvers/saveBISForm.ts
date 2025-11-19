import { APP } from '@vtex/api'
import { AppSettings } from '../typing/config'
import { ASRecord, CLRecord, UserType } from '../typing/md'
import { NewsletterSubscriptionData } from '../typing/newsletter'
import { ASfields, CLEntity, CLFields, sessionCookie } from '../utils/constants'
import {
  createDocument,
  deleteDocument,
  searchDocuments,
  updatePartialDocument,
} from '../utils/documentCRUD'
import { isValid, sendEventWithRetry, stringify } from '../utils/functions'
import { CustomLogger } from '../utils/Logger'

export const saveBISForm = async (
  _: any,
  input: { args: ASRecord },
  ctx: any
) => {
  const logger = new CustomLogger(ctx)
  const flowReference = saveBISForm.name
  try {
    let appSettings: AppSettings = await ctx.clients.apps.getAppSettings(APP.ID)
    checkPayload(input.args)
    let [session, asRecords, clRecords] = await Promise.all([
      ctx.clients.Vtex.getSession(
        sessionCookie,
        ctx.cookies.get(sessionCookie)
      ),
      searchDocuments(
        ctx,
        appSettings.mdEntity,
        ASfields,
        `email=${input.args.email} AND skuRefId=${input.args.skuRefId}`,
        { page: 1, pageSize: 100 }
      ) as Promise<ASRecord[]>,
      searchDocuments(ctx, CLEntity, CLFields, `email=${input.args.email}`, {
        page: 1,
        pageSize: 1,
      }) as Promise<CLRecord[]>,
    ])
    let isLoggedUser: boolean =
      session?.namespaces?.profile?.isAuthenticated?.value == 'true'
    console.log('🚀 ~ session?.namespaces:', session?.namespaces?.public)

    const UTMsInfo = {
      UtmCampaign: session?.namespaces?.public?.utm_campaign?.value,
      UtmMedium: session?.namespaces?.public?.utm_medium?.value,
      UtmSource: session?.namespaces?.public?.utm_source?.value,
    }

    let updateCL: boolean = false
    let sendEvent: boolean = false
    let userType = getUserTypeByHostname(ctx, input.args.host, appSettings)
    if (isValid(input.args.optin + '')) {
      if (userType == UserType.O2P || userType == UserType.VIP) {
        if (clRecords.length > 0) {
          updateCL = true
        } else {
          sendEvent = true // send event in both the cases optin = "true" and optin = "false" => needed for the transition true --> false
        }
      } else {
        if (
          !isLoggedUser ||
          clRecords.length <= 0 ||
          (isLoggedUser &&
            clRecords.length > 0 &&
            session.namespaces?.profile?.email?.value != clRecords[0].email)
        ) {
          throw new Error('Access denied')
        } else {
          updateCL = true
        }
      }
    }
    if (updateCL) {
      updatePartialDocument(ctx, CLEntity, clRecords[0].id!, {
        isNewsletterOptIn: input.args.optin,
      }).catch(err =>
        logger.error({
          flowReference,
          msg:`New subscription for 'back in stock': error while updating optin consent --data: ${stringify(
            input
          )} --err: ${stringify(err)}`
        })
      )
    }
    console.log('🚀 ~ sendEvent:', sendEvent)
    if (sendEvent) {
      let crmData: NewsletterSubscriptionData = {
        firstName: input.args.name!,
        lastName: input.args.surname!,
        email: input.args.email!,
        isNewsletterOptIn: input.args.optin!,
        campaign: input.args.campaign ?? null,
        userType: userType,
        partnerCode: session.namespaces?.public?.accessCode?.value ?? null,
        eventId: "New subscription for 'back in stock': ",
        ...UTMsInfo,
      }
      sendEventWithRetry(ctx, appSettings.crmEvent, crmData).catch(err =>
        logger.error(
          {
            flowReference,
            msg:`New subscription for 'back in stock': error while sending event to CRM app --data: ${stringify(
            input
          )} --err: ${stringify(err)}`
            })
      )
    }
    asRecords?.forEach(r =>
      deleteDocument(ctx, appSettings.mdEntity, r.id!).catch(err =>
        logger.error({
          flowReference,
          msg:`New subscription for 'back in stock': error while deleting old subscriptions --data: ${stringify(
            input
          )} --err: ${stringify(err)}`
          })
      )
    )
    let crmData: ASRecord = {
      email: input.args.email!,
      name: input.args.name!,
      productImageUrl: input.args.productImageUrl!,
      productUrl: input.args.productUrl!,
      skuId: input.args.skuId!,
      skuRefId: input.args.skuRefId!,
      createdAt: new Date().toISOString(),
      ...UTMsInfo,
    }

    crmData.tradePolicy = getTradePolicyIdByHostname(
      ctx,
      input.args.host,
      appSettings
    )
    crmData.sendAt = new Date().toISOString()
    crmData.notificationSend = 'false'
    await createDocument(ctx, appSettings.mdEntity, crmData)
    return true
  } catch (err) {
    console.error(err)
    logger.error({
      flowReference,
      msg:`Error while creating new subscription --details: ${stringify(
        err
      )} --data: ${JSON.stringify(input)} --hostname: ${ctx.host}`
      })
    throw new Error(err.msg ? err.msg : err)
  }
}

function checkPayload(BISForm: ASRecord): void {
  let isValidPayload =
    isValid(BISForm.email) &&
    isValid(BISForm.skuRefId) &&
    isValid(BISForm.host) &&
    (!isValid(BISForm.optin) ||
      (isValid(BISForm.optin) &&
        isValid(BISForm.name) &&
        isValid(BISForm.surname)))
  if (isValidPayload) {
    return
  }
  throw new Error('Bad request - email, skuRefId and host are mandatory')
}

function getUserTypeByHostname(
  ctx: Context,
  reqHost: string | undefined | null,
  appSettings: AppSettings
): string {
  let host = ctx.host?.includes(ctx.vtex.account) ? reqHost : ctx.host
  let userType: string | undefined | null = undefined
  if (appSettings.isCCProject) {
    switch (host) {
      case appSettings.eppInfo?.hostname:
        userType = UserType.EPP
        break
      case appSettings.ffInfo?.hostname:
        userType = UserType.FF
        break
      case appSettings.vipInfo?.hostname:
        userType = UserType.VIP
        break
      default:
        userType = host
    }
  } else {
    if (host == appSettings.o2pInfo?.hostname) {
      userType = UserType.O2P
    } else {
      userType = host
    }
  }
  if (!userType) {
    throw new Error('Unknown user cluster')
  }
  return userType
}

function getTradePolicyIdByHostname(
  ctx: Context,
  reqHost: string | undefined | null,
  appSettings: AppSettings
): string | null {
  let host = ctx.host?.includes(ctx.vtex.account) ? reqHost : ctx.host
  let tradePolicy: string | null = null
  if (appSettings.isCCProject) {
    switch (host) {
      case appSettings.eppInfo?.hostname:
        tradePolicy = appSettings.eppInfo?.tradePolicyId!
        break
      case appSettings.ffInfo?.hostname:
        tradePolicy = appSettings.ffInfo?.tradePolicyId!
        break
      case appSettings.vipInfo?.hostname:
        tradePolicy = appSettings.vipInfo?.tradePolicyId!
        break
    }
  }
  if (appSettings.isCCProject && !tradePolicy) {
    throw new Error('Unknown hostname')
  }
  return tradePolicy
}
