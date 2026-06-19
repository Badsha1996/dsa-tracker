import { MongoClient } from 'mongodb';

const uri = process.env.NEXT_PUBLIC_DB_URL || process.env.MONGODB_URI || '';
if (!uri) {
  throw new Error('Please add your Mongo URI to .env');
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

// DUE TO HOT MODULE IN DEV, WE HAVE TO USE GLOBAL VARIABLE 
// TO AVOID MULTIPLE CONNECTIONS IN DEV MODE, (basicially no multiple instances of MongoClient in dev mode)
// By Programmer Badsha Laskar
if (process.env.NODE_ENV === 'development') {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export default clientPromise;
