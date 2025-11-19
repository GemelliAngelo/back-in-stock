import { IOClients } from '@vtex/api'
import Vtex from './Vtex';
import VtexExt from './VtexExt';

export class Clients extends IOClients {
  public get Vtex() {
    return this.getOrSet("Vtex", Vtex);
  }
  public get VtexExt(){
    return this.getOrSet("VtexExt", VtexExt)
  }
}
