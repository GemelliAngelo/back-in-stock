import { APP } from "@vtex/api";
import { AppSettings } from "../typing/config";
import { isValid } from "../utils/functions";

export async function getAppSettings(ctx: Context, next: () => Promise<any>) {
  try {
    ctx.state.appSettings = await ctx.clients.apps.getAppSettings(APP.ID);
    
    await next();
  } catch (err) {
    // ctx.state.logger.error({
    //   flowReference,
    //   msg:err?.message ?? err
    // })
    ctx.status = 500;
    ctx.body = err.msg ? err.msg : "Internal Server Error";
  }
}

export async function checkAppSettings(appSettings: AppSettings): Promise<boolean> {
  return new Promise<boolean>((resolve, reject) => {
    if (
      isValid(appSettings.sessionCookie) && isValid(appSettings.allowedCredentials) && isValid(appSettings.mdEntity) && isValid(appSettings.crmEvent) &&
      (
        (
          !appSettings.isCCProject &&
          isValid(appSettings.o2pInfo?.hostname)
        ) || appSettings.isCCProject
      )
    ) {
      resolve(true)
    } else {
      reject({ msg: "Error while retrieving app settings --details: some app properties are empty" })
    }
  })
}
