// ============================================================
// Cybertrunk Investment – Local JSON Database Persistence Layer
// ============================================================

import fs from "fs";
import path from "path";

function toTimestamp(val: any): number {
  if (val instanceof Date) return val.getTime();
  if (typeof val === "string" && !isNaN(Date.parse(val))) return Date.parse(val);
  return val;
}

function matchQuery(item: any, query: any): boolean {
  if (!query || Object.keys(query).length === 0) return true;
  return Object.entries(query).every(([key, value]) => {
    const itemVal = item[key];

    if (value && typeof value === "object" && !(value instanceof Date)) {
      if ("$gte" in value) {
        return toTimestamp(itemVal) >= toTimestamp((value as any).$gte);
      }
      if ("$lte" in value) {
        return toTimestamp(itemVal) <= toTimestamp((value as any).$lte);
      }
      if ("$ne" in value) {
        return itemVal !== (value as any).$ne;
      }
      if ("$in" in value) {
        return (value as any).$in.includes(itemVal);
      }
    }

    // Date / string date comparison
    if (
      value instanceof Date ||
      (typeof itemVal === "string" &&
        !isNaN(Date.parse(itemVal)) &&
        typeof value === "string" &&
        !isNaN(Date.parse(value)))
    ) {
      return toTimestamp(itemVal) === toTimestamp(value);
    }

    return itemVal === value;
  });
}

class MockQuery {
  private _sortObj: any = null;
  private _skipVal: number = 0;
  private _limitVal: number = 0;

  constructor(
    private model: MockModel,
    private executeQuery: () => any,
    private isSingle: boolean = false
  ) {}

  sort(sortObj: any) {
    this._sortObj = sortObj;
    return this;
  }

  skip(skipVal: number) {
    this._skipVal = skipVal;
    return this;
  }

  limit(limitVal: number) {
    this._limitVal = limitVal;
    return this;
  }

  lean() {
    return this;
  }

  select(selectStr: string) {
    return this;
  }

  async then(
    onfulfilled?: (value: any) => any,
    onrejected?: (reason: any) => any
  ) {
    try {
      let results = this.executeQuery();

      if (this.isSingle) {
        const wrapped = this.model.wrapDoc(results);
        if (onfulfilled) return onfulfilled(wrapped);
        return wrapped;
      }

      if (Array.isArray(results)) {
        if (this._sortObj) {
          const [sortKey, sortDir] = Object.entries(this._sortObj)[0];
          results.sort((a, b) => {
            const aVal = toTimestamp(a[sortKey]);
            const bVal = toTimestamp(b[sortKey]);
            if (aVal < bVal) return sortDir === -1 ? 1 : -1;
            if (aVal > bVal) return sortDir === -1 ? -1 : 1;
            return 0;
          });
        }
        if (this._skipVal) {
          results = results.slice(this._skipVal);
        }
        if (this._limitVal) {
          results = results.slice(0, this._limitVal);
        }
        const wrapped = results.map((item: any) => this.model.wrapDoc(item));
        if (onfulfilled) return onfulfilled(wrapped);
        return wrapped;
      }

      if (onfulfilled) return onfulfilled(results);
      return results;
    } catch (err) {
      if (onrejected) return onrejected(err);
      throw err;
    }
  }
}

export class MockModel {
  constructor(public filename: string) {}

  private getFilePath(): string {
    return path.join(process.cwd(), "data", `${this.filename}.json`);
  }

  private readData(): any[] {
    const filePath = this.getFilePath();
    try {
      if (!fs.existsSync(filePath)) {
        return [];
      }
      const fileContent = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(fileContent || "[]");
    } catch (err) {
      console.error(`Error reading ${this.filename}.json:`, err);
      return [];
    }
  }

  private writeData(data: any[]) {
    const filePath = this.getFilePath();
    const dataDir = path.dirname(filePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  }

  wrapDoc(item: any) {
    if (!item) return null;
    const doc = { ...item };

    if (this.filename === "users") {
      doc.comparePassword = async function (candidatePassword: string): Promise<boolean> {
        const bcrypt = require("bcryptjs");
        return bcrypt.compare(candidatePassword, item.password);
      };
    }
    return doc;
  }

  async create(data: any) {
    const allData = this.readData();
    const dataCopy = { ...data };

    if (this.filename === "users") {
      if (dataCopy.password) {
        const bcrypt = require("bcryptjs");
        const salt = bcrypt.genSaltSync(12);
        dataCopy.password = bcrypt.hashSync(dataCopy.password, salt);
      }
      if (!dataCopy.referralCode) {
        dataCopy.referralCode =
          "GW" + Math.random().toString(36).substring(2, 8).toUpperCase();
      }
    }

    const newItem = {
      _id: dataCopy._id || Math.random().toString(36).substring(2, 11),
      createdAt: dataCopy.createdAt || new Date().toISOString(),
      updatedAt: dataCopy.updatedAt || new Date().toISOString(),
      ...dataCopy,
    };

    allData.push(newItem);
    this.writeData(allData);
    return this.wrapDoc(newItem);
  }

  async insertMany(items: any[]) {
    const allData = this.readData();
    const newItems = items.map((item) => {
      const dataCopy = { ...item };
      if (this.filename === "users") {
        if (dataCopy.password) {
          const bcrypt = require("bcryptjs");
          const salt = bcrypt.genSaltSync(12);
          dataCopy.password = bcrypt.hashSync(dataCopy.password, salt);
        }
        if (!dataCopy.referralCode) {
          dataCopy.referralCode =
            "GW" + Math.random().toString(36).substring(2, 8).toUpperCase();
        }
      }

      return {
        _id: dataCopy._id || Math.random().toString(36).substring(2, 11),
        createdAt: dataCopy.createdAt || new Date().toISOString(),
        updatedAt: dataCopy.updatedAt || new Date().toISOString(),
        ...dataCopy,
      };
    });

    allData.push(...newItems);
    this.writeData(allData);
    return newItems.map((item) => this.wrapDoc(item));
  }

  find(query: any = {}) {
    return new MockQuery(this, () => {
      const allData = this.readData();
      return allData.filter((item) => matchQuery(item, query));
    });
  }

  findOne(query: any = {}) {
    return new MockQuery(
      this,
      () => {
        const allData = this.readData();
        const found = allData.find((item) => matchQuery(item, query));
        return found ? found : null;
      },
      true
    );
  }

  findById(id: string) {
    return new MockQuery(
      this,
      () => {
        const allData = this.readData();
        const found = allData.find((item) => item._id === id);
        return found ? found : null;
      },
      true
    );
  }

  async findByIdAndUpdate(id: string, update: any, options: any = {}) {
    const allData = this.readData();
    const index = allData.findIndex((item) => item._id === id);
    if (index === -1) return null;

    const current = { ...allData[index] };
    const changes = { ...update };

    if (changes.$inc) {
      for (const [key, value] of Object.entries(changes.$inc)) {
        current[key] = (Number(current[key]) || 0) + Number(value);
      }
      delete changes.$inc;
    }

    if (changes.$set) {
      Object.assign(current, changes.$set);
      delete changes.$set;
    }

    Object.assign(current, changes);
    current.updatedAt = new Date().toISOString();

    allData[index] = current;
    this.writeData(allData);
    return this.wrapDoc(current);
  }

  async countDocuments(query: any = {}): Promise<number> {
    const allData = this.readData();
    const filtered = allData.filter((item) => matchQuery(item, query));
    return filtered.length;
  }

  async aggregate(pipeline: any[]): Promise<any[]> {
    let data = this.readData();

    for (const stage of pipeline) {
      if (stage.$match) {
        data = data.filter((item) => {
          return Object.entries(stage.$match).every(([key, value]) => {
            if (value && typeof value === "object" && "$in" in value) {
              return (value.$in as any[]).includes(item[key]);
            }
            return item[key] === value;
          });
        });
      }

      if (stage.$group) {
        const groupTotal: any = {};
        const sumField = Object.keys(stage.$group).find((k) => k !== "_id");
        if (sumField) {
          const sumExpression = stage.$group[sumField].$sum;
          const propName = sumExpression.startsWith("$")
            ? sumExpression.substring(1)
            : sumExpression;

          const totalSum = data.reduce(
            (sum, item) => sum + (Number(item[propName]) || 0),
            0
          );
          return [{ _id: null, [sumField]: totalSum }];
        }
      }
    }
    return data;
  }
}
