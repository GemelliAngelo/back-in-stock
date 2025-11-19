import { json } from "co-body";
import { stringify } from "querystring";
import { deleteDocument } from "../utils/documentCRUD";

export async function deleteSubscription(ctx: Context, next: () => Promise<any>) {
  const flowReference = deleteSubscription.name
  try {
    let req: { id: string } = await json(ctx);
    deleteDocument(ctx, ctx.state.appSettings!.mdEntity, req.id)
      .catch(err => ctx.state.logger.error({
        logId: req.id,
        flowReference,
        msg:`Delete subscription for 'back in stock': ${stringify(err)}`
      }))
    ctx.status = 200;
    ctx.body = "OK";
  } catch (err) {
    ctx.status = 500;
    ctx.body = "Internal Server Error";
    ctx.state.logger.error({
      flowReference,
      msg:`Delete subscription for 'back in stock': ${stringify(err)}`
    });
  }
  await next();
}
