export async function productByCategory(ctx: Context, next: () => Promise<any>) {
  try {
    console.log(ctx.state.appSettings);
    const response = await ctx.clients.VtexExt.searchProduct("cover")
    console.log(response);
    ctx.status = 200
    ctx.body = response
    await next();
  } catch (err) {
    // ctx.state.logger.error({
    //   flowReference,
    //   msg:err?.message ?? err
    // })
    console.log(err);
    
    ctx.status = 500;
    ctx.body = err.msg ? err.msg : "Internal Server Error";
  }
}