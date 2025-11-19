export default async function productByReference(
  ctx: Context,
  next: () => Promise<any>
) {
  try {
    const refId = ctx.state.appSettings?.referenceId ?? " ";

    const res = await ctx.clients.Vtex.getProductByRefId(refId);
    ctx.status = 200;
    ctx.body = res;

    await next();
  } catch (err) {
    ctx.status = 500;
    ctx.body = err.msg ? err.msg : "Internal Server Error";
  }
}
