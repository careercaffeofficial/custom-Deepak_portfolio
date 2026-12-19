import net from 'node:net';
import { MongoClient, GridFSBucket } from 'mongodb';
import { Readable } from 'node:stream';

export class MongoPortfolioStore {
  constructor(uri) {
    this.uri = uri;
    this.client = null;
    this.db = null;
    this.bucket = null;
  }

  async connect() {
    net.setDefaultAutoSelectFamily?.(false);

    const isTlsUri = this.uri.startsWith('mongodb+srv://') || /[?&](tls|ssl)=true/i.test(this.uri);
    const clientOptions = {
      autoSelectFamily: false,
      family: 4,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      ...(isTlsUri ? { ecdhCurve: 'X25519:P-256:P-384' } : {}),
    };

    let lastErr;
    for (let attempt = 0; attempt < 5; attempt++) {
      this.client = new MongoClient(this.uri, clientOptions);
      try {
        await this.client.connect();
        await this.client.db().command({ ping: 1 });
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        await this.client.close().catch(() => {});
        this.client = null;
        if (attempt < 4) {
          await new Promise((r) => setTimeout(r, 500));
        }
      }
    }
    if (lastErr) throw lastErr;

    this.db = this.client.db();
    this.bucket = new GridFSBucket(this.db, { bucketName: 'uploads' });

    await Promise.all([
      this.db.collection('works').createIndex({ order: 1 }),
      this.db.collection('works').createIndex({ slug: 1 }, { unique: true }),
      this.db.collection('graphics').createIndex({ order: 1 }),
      this.db.collection('research').createIndex({ order: 1 }),
      this.db.collection('research').createIndex({ slug: 1 }, { unique: true }),
    ]);
  }

  async close() {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      this.bucket = null;
    }
  }

  async hasSeededPortfolio() {
    const profileDoc = await this.db.collection('site_config').findOne({ _id: 'profile' });
    return Boolean(profileDoc);
  }

  async readPortfolio() {
    const [configs, works, graphics, research] = await Promise.all([
      this.db
        .collection('site_config')
        .find({ _id: { $in: ['profile', 'home', 'about', 'researchStats', 'themePresets'] } })
        .toArray(),
      this.db.collection('works').find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray(),
      this.db.collection('graphics').find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray(),
      this.db.collection('research').find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray(),
    ]);

    const byId = Object.fromEntries(configs.map((doc) => [doc._id, doc.value]));
    return {
      profile: byId.profile || {},
      home: byId.home || {},
      about: byId.about || {},
      works: works.map(({ order: _o, ...rest }) => rest),
      graphics: graphics.map(({ order: _o, ...rest }) => rest),
      research: research.map(({ order: _o, ...rest }) => rest),
      researchStats: byId.researchStats || [],
      themePresets: byId.themePresets || {},
    };
  }

  async writePortfolio(data) {
    const configCol = this.db.collection('site_config');
    const ops = [
      configCol.updateOne({ _id: 'profile' }, { $set: { value: data.profile || {} } }, { upsert: true }),
      configCol.updateOne({ _id: 'home' }, { $set: { value: data.home || {} } }, { upsert: true }),
      configCol.updateOne({ _id: 'about' }, { $set: { value: data.about || {} } }, { upsert: true }),
      configCol.updateOne(
        { _id: 'researchStats' },
        { $set: { value: data.researchStats || [] } },
        { upsert: true }
      ),
    ];
    if (data.themePresets && Object.keys(data.themePresets).length > 0) {
      ops.push(
        configCol.updateOne(
          { _id: 'themePresets' },
          { $set: { value: data.themePresets } },
          { upsert: true }
        )
      );
    }
    await Promise.all(ops);

    await this.replaceCollection('works', data.works || []);
    await this.replaceCollection('graphics', data.graphics || []);
    await this.replaceCollection('research', data.research || []);

    return this.readPortfolio();
  }

  async replaceCollection(name, items) {
    const col = this.db.collection(name);
    await col.deleteMany({});
    if (items.length > 0) {
      const docs = items.map((item, idx) => ({
        ...item,
        order: idx,
        updatedAt: new Date().toISOString(),
      }));
      await col.insertMany(docs);
    }
  }

  async readAuthConfig() {
    const doc = await this.db.collection('site_config').findOne({ _id: 'auth' });
    return doc ? doc.value : null;
  }

  async writeAuthConfig(config) {
    await this.db.collection('site_config').updateOne(
      { _id: 'auth' },
      { $set: { value: config } },
      { upsert: true }
    );
    return config;
  }

  async saveMediaFile({ filename, buffer, mimetype, originalName }) {
    const existing = await this.bucket.find({ filename }).toArray();
    for (const file of existing) {
      await this.bucket.delete(file._id);
    }

    await new Promise((resolve, reject) => {
      const uploadStream = this.bucket.openUploadStream(filename, {
        contentType: mimetype || 'application/octet-stream',
        metadata: { originalName: originalName || filename },
      });
      Readable.from(buffer)
        .pipe(uploadStream)
        .on('error', reject)
        .on('finish', resolve);
    });

    return {
      url: `/uploads/${filename}`,
      filename,
      originalName: originalName || filename,
      size: buffer.length,
      mimetype: mimetype || 'application/octet-stream',
    };
  }

  async hasMediaFile(filename) {
    const files = await this.bucket.find({ filename }).limit(1).toArray();
    return files.length > 0;
  }

  async listMediaFiles() {
    const docs = await this.bucket.find({}).sort({ uploadDate: -1 }).toArray();
    return docs.map((d) => ({
      filename: d.filename,
      url: `/uploads/${d.filename}`,
      size: d.length,
      mimetype: d.contentType || 'application/octet-stream',
      updatedAt: (d.uploadDate || new Date()).toISOString(),
    }));
  }

  async openMediaDownload(filename) {
    const files = await this.bucket.find({ filename }).sort({ uploadDate: -1 }).limit(1).toArray();
    if (!files.length) return null;
    const fileDoc = files[0];
    return {
      contentType: fileDoc.contentType || 'application/octet-stream',
      length: fileDoc.length,
      stream: this.bucket.openDownloadStream(fileDoc._id),
    };
  }

  async deleteMediaFile(filename) {
    const files = await this.bucket.find({ filename }).toArray();
    if (!files.length) return false;
    for (const f of files) {
      await this.bucket.delete(f._id);
    }
    return true;
  }

  async getStats() {
    const [worksCount, graphicsCount, researchCount, mediaCount] = await Promise.all([
      this.db.collection('works').countDocuments(),
      this.db.collection('graphics').countDocuments(),
      this.db.collection('research').countDocuments(),
      this.db.collection('uploads.files').countDocuments(),
    ]);
    return {
      mode: 'mongodb',
      dbName: this.db.databaseName,
      collections: {
        works: worksCount,
        graphics: graphicsCount,
        research: researchCount,
        mediaFiles: mediaCount,
      },
    };
  }
}
