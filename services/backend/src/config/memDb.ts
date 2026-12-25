import bcrypt from 'bcryptjs';

class SingleDocChain {
  doc: any;

  constructor(doc: any) {
    this.doc = doc;
  }

  populate(field: string, selectFields?: string) {
    if (this.doc && this.doc[field]) {
      const foreignId = this.doc[field];
      const idStr = foreignId._id ? foreignId._id.toString() : foreignId.toString();
      for (const col of Object.values(memStore)) {
        const match = col.docs.find((d) => d._id.toString() === idStr);
        if (match) {
          this.doc[field] = col.wrapDoc(match);
          break;
        }
      }
    }
    return this;
  }

  select(fields: string) {
    if (this.doc && fields.includes('-password')) {
      delete this.doc.password;
    }
    return this;
  }

  then(resolve: (val: any) => any, reject?: (err: any) => any) {
    return Promise.resolve(this.doc).then(resolve, reject);
  }
}

// In-memory document storage engine
export class InMemoryCollection {
  name: string;
  docs: any[];

  constructor(name: string) {
    this.name = name;
    this.docs = [];
  }

  generateId() {
    return '66' + Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 16);
  }

  matchQuery(doc: any, query: any = {}): boolean {
    for (const key of Object.keys(query)) {
      if (key === '$or') {
        const matchesOr = query.$or.some((sub: any) => this.matchQuery(doc, sub));
        if (!matchesOr) return false;
        continue;
      }

      if (key === '$ne') continue;

      if (key === '_id' && query._id && query._id.$ne) {
        if (doc._id.toString() === query._id.$ne.toString()) return false;
        continue;
      }

      // Geospatial query
      if (key === 'location' && query.location && query.location.$geoWithin) {
        const [centerLng, centerLat] = query.location.$geoWithin.$centerSphere[0];
        const rad = query.location.$geoWithin.$centerSphere[1];
        const [dLng, dLat] = doc.location.coordinates;
        const dLatRad = ((dLat - centerLat) * Math.PI) / 180;
        const dLonRad = ((dLng - centerLng) * Math.PI) / 180;
        const a =
          Math.sin(dLatRad / 2) * Math.sin(dLatRad / 2) +
          Math.cos((centerLat * Math.PI) / 180) *
            Math.cos((dLat * Math.PI) / 180) *
            Math.sin(dLonRad / 2) *
            Math.sin(dLonRad / 2);
        const dist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        if (dist > rad * 1.5) return false;
        continue;
      }

      const qVal = query[key];
      const docVal = key.includes('.') ? key.split('.').reduce((o, i) => o?.[i], doc) : doc[key];

      if (qVal && typeof qVal === 'object') {
        if (qVal.$regex) {
          const re = new RegExp(qVal.$regex, qVal.$options || '');
          if (!re.test(String(docVal || ''))) return false;
          continue;
        }
        if (qVal.$in && Array.isArray(qVal.$in)) {
          if (!qVal.$in.map(String).includes(String(docVal))) return false;
          continue;
        }
        if (qVal.$gte !== undefined) {
          if (docVal < qVal.$gte) return false;
          continue;
        }
        if (qVal.$lte !== undefined) {
          if (docVal > qVal.$lte) return false;
          continue;
        }
      } else if (qVal !== undefined) {
        if (Array.isArray(docVal)) {
          if (!docVal.includes(qVal)) return false;
        } else if (String(docVal) !== String(qVal)) {
          return false;
        }
      }
    }
    return true;
  }

  find(query: any = {}) {
    const matched = this.docs.filter((d) => this.matchQuery(d, query));
    return new QueryChain(matched.map((d) => this.wrapDoc(d)));
  }

  findOne(query: any = {}) {
    const matched = this.docs.find((d) => this.matchQuery(d, query));
    return new SingleDocChain(matched ? this.wrapDoc(matched) : null);
  }

  findById(id: any) {
    if (!id) return new SingleDocChain(null);
    const target = id._id ? id._id.toString() : id.toString();
    const matched = this.docs.find((d) => d._id.toString() === target);
    return new SingleDocChain(matched ? this.wrapDoc(matched) : null);
  }

  async countDocuments(query: any = {}) {
    return this.docs.filter((d) => this.matchQuery(d, query)).length;
  }

  async create(data: any) {
    const id = data._id || this.generateId();
    const now = new Date();
    const defaultRoles = data.roles || (data.role === 'SUPER_ADMIN' ? ['SUPER_ADMIN', 'BORROWER', 'CHARGER_GIVER'] : ['BORROWER', 'CHARGER_GIVER']);
    const doc = {
      isActive: data.isActive !== undefined ? data.isActive : true,
      roles: defaultRoles,
      activeRole: data.activeRole || data.role || 'BORROWER',
      ...data,
      _id: id,
      createdAt: data.createdAt ? new Date(data.createdAt) : now,
      updatedAt: now,
    };

    if (data.password && !data.password.startsWith('$2a$') && !data.password.startsWith('$2b$')) {
      const salt = await bcrypt.genSalt(10);
      doc.password = await bcrypt.hash(data.password, salt);
    }

    this.docs.push(doc);
    return this.wrapDoc(doc);
  }

  async updateMany(query: any, update: any) {
    const matched = this.docs.filter((d) => this.matchQuery(d, query));
    for (const d of matched) {
      if (update.$set) {
        Object.assign(d, update.$set);
      }
    }
    return { modifiedCount: matched.length };
  }

  async findByIdAndUpdate(id: any, update: any) {
    const doc = await this.findById(id);
    if (!doc) return null;
    if (update.$set) Object.assign(doc, update.$set);
    else Object.assign(doc, update);
    return doc;
  }

  async findOneAndUpdate(query: any, update: any) {
    const doc = await this.findOne(query);
    if (!doc) return null;
    if (update.$set) Object.assign(doc, update.$set);
    else Object.assign(doc, update);
    return doc;
  }

  async findByIdAndDelete(id: any) {
    const target = id.toString();
    const idx = this.docs.findIndex((d) => d._id.toString() === target);
    if (idx !== -1) {
      this.docs.splice(idx, 1);
      return true;
    }
    return null;
  }

  async deleteMany(query: any = {}) {
    if (Object.keys(query).length === 0) {
      this.docs = [];
    } else {
      this.docs = this.docs.filter((d) => !this.matchQuery(d, query));
    }
  }

  wrapDoc(raw: any) {
    const self = this;
    const doc = { ...raw };

    doc.save = async function () {
      doc.updatedAt = new Date();
      if (doc.password && !doc.password.startsWith('$2a$') && !doc.password.startsWith('$2b$')) {
        const salt = await bcrypt.genSalt(10);
        doc.password = await bcrypt.hash(doc.password, salt);
      }
      const idx = self.docs.findIndex((d) => d._id.toString() === doc._id.toString());
      if (idx !== -1) {
        self.docs[idx] = { ...doc };
      } else {
        self.docs.push({ ...doc });
      }
      return doc;
    };

    doc.comparePassword = async function (candidate: string) {
      if (!doc.password) return false;
      return bcrypt.compare(candidate, doc.password);
    };

    doc.toObject = function () {
      return { ...doc };
    };

    return doc;
  }
}

class QueryChain {
  results: any[];

  constructor(items: any[]) {
    this.results = items;
  }

  populate(field: string, selectFields?: string) {
    for (const item of this.results) {
      const foreignId = item[field];
      if (foreignId) {
        const idStr = foreignId._id ? foreignId._id.toString() : foreignId.toString();
        for (const col of Object.values(memStore)) {
          const match = col.docs.find((d) => d._id.toString() === idStr);
          if (match) {
            item[field] = col.wrapDoc(match);
            break;
          }
        }
      }
    }
    return this;
  }

  select(fields: string) {
    if (fields.includes('-password')) {
      for (const item of this.results) {
        delete item.password;
      }
    }
    return this;
  }

  sort(sortObj: any) {
    for (const [key, dir] of Object.entries(sortObj)) {
      this.results.sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];
        if (dir === -1) return aVal < bVal ? 1 : -1;
        return aVal > bVal ? 1 : -1;
      });
    }
    return this;
  }

  limit(num: number) {
    this.results = this.results.slice(0, num);
    return this;
  }

  skip(num: number) {
    this.results = this.results.slice(num);
    return this;
  }

  then(resolve: (value: any[]) => any, reject?: (reason: any) => any) {
    return Promise.resolve(this.results).then(resolve, reject);
  }
}

export const memStore: Record<string, InMemoryCollection> = {
  users: new InMemoryCollection('users'),
  vehicles: new InMemoryCollection('vehicles'),
  chargers: new InMemoryCollection('chargers'),
  bookings: new InMemoryCollection('bookings'),
  transactions: new InMemoryCollection('transactions'),
  reviews: new InMemoryCollection('reviews'),
  notifications: new InMemoryCollection('notifications'),
  payouts: new InMemoryCollection('payouts'),
  adminsettings: new InMemoryCollection('adminsettings'),
};
