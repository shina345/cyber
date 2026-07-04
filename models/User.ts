// ============================================================
// Cybertrunk Investment – User Model (Local JSON DB Adapter)
// ============================================================

import type { IUser } from "@/types";
import { MockModel } from "@/lib/local-db";

export interface UserDocument extends Omit<IUser, "_id"> {
  _id: string;
  firstDepositAt?: string | Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const User = new MockModel("users") as any;

export default User;
