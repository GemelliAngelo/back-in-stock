import { sha512 } from "../utils/cryptography";

export async function checkVtexCredentials(ctx: Context, next: () => Promise<any>) {
  const flowReference = checkVtexCredentials.name
  try {
    let enabledCredentials = ctx.state.appSettings!.allowedCredentials?.split(";");
    if (enabledCredentials) {
      let found = enabledCredentials.find(f => f.split(":")[0] == sha512(ctx.get("X-VTEX-API-AppKey")).substring(0, 64) && f.split(":")[1] == sha512(ctx.get('X-VTEX-API-AppToken')).substring(0, 64));
      if (found) {
        await next();
      } else {
        ctx.state.logger.debug({
          flowReference,
          msg: "Invalid Credentials"
        })
        ctx.status = 401;
        ctx.body = "Invalid Credentials";
      }
    } else {
      ctx.state.logger.debug({
        flowReference,
        msg: "Missing Credentials"
      })
      ctx.status = 403;
      ctx.body = "Forbidden Access";
    }
  } catch (err) {
    ctx.state.logger.error({
      flowReference,
      msg: err?.message ?? err
    })
    ctx.status = 500;
    ctx.body = "Internal Server Error";
  }
}

