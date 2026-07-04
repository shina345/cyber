// ============================================================
// Cybertrunk Investment – Investment Model (Local JSON DB Adapter)
// ============================================================

import type { IInvestment } from "@/types";
import { MockModel } from "@/lib/local-db";

export interface InvestmentDocument extends Omit<IInvestment, "_id"> {
  _id: string;
}

const Investment = new MockModel("investments") as any;

export default Investment;
