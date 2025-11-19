import { ACCOUNT, ExternalClient, InstanceOptions, IOContext } from "@vtex/api";
 
export default class VtexExt extends ExternalClient {
    constructor(ctx: IOContext, options?: InstanceOptions) {
        super(`http://${ACCOUNT}.myvtex.com`, ctx, options)
    }
 
    /**
     * Patch an individual product in Clerk.io
     */
    public async patchProduct(body: any): Promise<any> {
        const headers = {
            'Content-Type': 'application/json',
            'X-VTEX-Use-Https': 'true'
        }
        return await this.http.patch(`v2/products?key=${body.key}`, body, { headers })
    }

    public async searchProduct(query:string):Promise<any>{
        return await this.http.get(`/api/io/_v/api/intelligent-search/product_search/?query=${query}`)
    }
 
 
 
}
 