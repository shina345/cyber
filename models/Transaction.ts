// ============================================================
// Cybertrunk Investment – Transaction Model (Local JSON DB Adapter)
// ============================================================

import type { ITransaction } from "@/types";
import { MockModel } from "@/lib/local-db";

export interface TransactionDocument extends Omit<ITransaction, "_id"> {
  _id: string;
}

const Transaction = new MockModel("transactions") as any;

export default Transaction;
