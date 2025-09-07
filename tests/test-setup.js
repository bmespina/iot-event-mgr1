import { beforeAll, afterAll, beforeEach } from "vitest";
import { LambdaClient, InvokeCommand } from "@aws-sdk/client-lambda";
import { MongoClient } from "mongodb";
import { TEST_LOCATION_ID } from "./test-data";

// Database connection variables
let mongoClient;
let mongoDatabase;
let collections = {};

// AWS Lambda client
const lambdaClient = new LambdaClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Collection names mapping
export const COLLECTION_NAMES = {
  groups: "groups",
  devices: "devices",
  locationStatsDaily: "location_stats_daily",
  locationStatsMonthly: "location_stats_monthly",
  locationStatsYearly: "location_stats_yearly",
  flowEventsDaily: "flow_events_summary_daily",
  flowEventsMonthly: "flow_events_summary_monthly",
  flowEventsYearly: "flow_events_summary_yearly",
};

// Export collections for use in tests
export { collections };

// Initialize collections
const initializeCollections = () => {
  for (const [key, collectionName] of Object.entries(COLLECTION_NAMES)) {
    collections[key] = mongoDatabase.collection(collectionName);
  }
};

// Clear all collections
const clearAllCollections = async () => {
  await Promise.all(
    Object.values(collections).map((collection) =>
      collection.deleteMany({
        $or: [{ location_id: TEST_LOCATION_ID }, { _id: TEST_LOCATION_ID }],
      })
    )
  );
};

// Lambda invocation helper
export const invokeLambda = async () => {
  const input = {
    FunctionName: process.env.AWS_LAMBDA_NAME,
    InvocationType: "Event",
  };
  const command = new InvokeCommand(input);
  const response = await lambdaClient.send(command);
  return response;
};

// Setup hooks - these will be called by test files that import this module
export const setupTestEnvironment = () => {
  beforeAll(async () => {
    expect(process.env.MONGODB_URI).toContain("testcluster");
    mongoClient = await MongoClient.connect(process.env.MONGODB_URI);
    mongoDatabase = mongoClient.db("aquai_db");
    initializeCollections();
  }, 30000);

  beforeEach(async () => {
    // await clearAllCollections();
    // Test files will handle their own data insertion
  }, 30000);

  afterAll(async () => {
    if (mongoClient) {
      // await clearAllCollections();
      await mongoClient.close();
    }
  });
};
