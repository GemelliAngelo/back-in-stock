import { APP, LINKED, Logger, LogLevel } from "@vtex/api";


export interface LogParams {
  flowReference:string,
  msg: any,
  logId?:string
}
interface LogRecord {
  appName: string,
  logId?:string,
  message: string,
  severity: string,
  flowReference:string,
}

export class CustomLogger extends Logger{

  #app: string
  #eventKey: string
  #ctx: Context

  #maxRetries = 5;
  #maxWaitTime = 500;
  
  constructor(ctx: Context | any) {
    super(ctx)
    this.#app = APP.NAME,
    this.#eventKey = "save-log"
    this.#ctx = ctx    
  }

  info = ({ msg, logId, flowReference } :LogParams): void => { this.writeLog( msg, LogLevel.Info, flowReference, logId )}
  debug = ({ msg, logId, flowReference } :LogParams): void => { this.writeLog( msg, LogLevel.Debug, flowReference,  logId )}
  warn = ({ msg, logId, flowReference } :LogParams): void => { this.writeLog( msg, LogLevel.Warn, flowReference, logId )}
  error = ({ msg, logId, flowReference } :LogParams): void => { this.writeLog( msg, LogLevel.Error, flowReference, logId )}

  private writeLog(  message: any, severity: string, flowReference: string, logId?:string ): void {  
    let log: LogRecord = {
      appName: this.#app,
      message: this.getMessage(message),
      severity,
      logId,
      flowReference: flowReference!
    }
    if (LINKED)
      console.log(`log ${severity.toUpperCase()}:\n`, log)
    else this.triggerEvent(this.#ctx, this.#eventKey, log)
      .then(() => console.log(`log ${severity.toUpperCase()}: ok`))
      .catch(err => console.log(this.getGenericErr(err)))
  }

  private getGenericErr = (err:any) => `error: ${this.getMessage(err)}`
    
  private getMessage = (msg: any): string => 
    typeof msg == "object" ? JSON.stringify(msg, this.getCircularReplacer()) : (msg + "");
  
  private getCircularReplacer = () => {
    const seen = new WeakSet();
    return ({ }, value: object | null) => {
      if (typeof value === "object" && value !== null) {
        if (seen.has(value)) {
          return;
        }
        seen.add(value);
      }
      return value;
    };
  }
  
  
private wait = (time: number): Promise<boolean> => 
    new Promise<boolean>((resolve) => {
    setTimeout(() => {
      resolve(true);
    }, time);
  })


private triggerEvent = (ctx: Context, eventKey: string, entry: LogRecord, retry: number = 0): Promise<any> => 
  new Promise<any>((resolve, reject) => 
    ctx.clients.events.sendEvent("", eventKey, entry)
      .then(res => { resolve(res) })
      .catch(async (err) => {
        if (retry <this.#maxRetries) {
          await this.wait(this.#maxWaitTime);
          return this.triggerEvent(ctx, eventKey, entry, retry + 1).then(res0 => resolve(res0)).catch(err0 => reject(err0))
        } else 
            reject(err);
      })
    )  
}
