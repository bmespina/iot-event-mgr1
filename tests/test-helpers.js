import { expect } from "vitest";
import { collections } from "./test-setup.js";
import {
  createExpectedFlowEvents,
  createExpectedLocationStats,
  createTestLocation,
  createTestStats,
  testDevices,
} from "./test-data.js";

// Assertion helpers
export const assertNoAggregationResults = async (locationId) => {
  // Check location stats
  const locationStatsChecks = [
    collections.locationStatsDaily.findOne({
      location_id: locationId,
    }),
    collections.locationStatsMonthly.findOne({
      location_id: locationId,
    }),
    collections.locationStatsYearly.findOne({
      location_id: locationId,
    }),
  ];

  const locationResults = await Promise.all(locationStatsChecks);
  locationResults.forEach((result) => expect(result).toBeFalsy());

  const flowEventsChecks = [
    collections.flowEventsDaily.findOne({
      location_id: locationId,
    }),
    collections.flowEventsMonthly.findOne({
      location_id: locationId,
    }),
    collections.flowEventsYearly.findOne({
      location_id: locationId,
    }),
  ];

  const flowResults = await Promise.all(flowEventsChecks);
  flowResults.forEach((result) => expect(result).toBeFalsy());
};

export const assertAggregationResults = async (locationId) => {
  // Check location stats
  const locationStatsChecks = [
    collections.locationStatsDaily.findOne({
      location_id: locationId,
    }),
    collections.locationStatsMonthly.findOne({
      location_id: locationId,
    }),
    collections.locationStatsYearly.findOne({
      location_id: locationId,
    }),
  ];

  const locationResults = await Promise.all(locationStatsChecks);
  locationResults.forEach((result) => expect(result).not.toBeNull());

  // Check flow events
  const flowEventsChecks = [
    collections.flowEventsDaily.findOne({
      location_id: locationId,
    }),
    collections.flowEventsMonthly.findOne({
      location_id: locationId,
    }),
    collections.flowEventsYearly.findOne({
      location_id: locationId,
    }),
  ];

  const flowResults = await Promise.all(flowEventsChecks);
  flowResults.forEach((result) => expect(result).not.toBeNull());
};

// Device manipulation helpers
export const updateDeviceWithStats = async (
  devices,
  deviceType,
  statsOverrides = {}
) => {
  const { _id } = devices.find((d) => d.device_type === deviceType);
  const stats = createTestStats(statsOverrides);

  return await collections.devices.findOneAndUpdate(
    { _id },
    {
      $set: {
        today: { ...stats },
        month_to_month: { ...stats },
        year_to_date: { ...stats },
      },
    },
    { returnDocument: "after" }
  );
};

export const updateMultipleDevicesWithStats = async (
  updatedDevices,
  deviceTypes,
  statsOverrides = {}
) => {
  const devices = updatedDevices.filter((t) =>
    deviceTypes.includes(t.device_type)
  );
  const stats = createTestStats(statsOverrides);

  await collections.devices.updateMany(
    { _id: { $in: devices.map((d) => d._id) } },
    {
      $set: {
        today: stats,
        month_to_month: stats,
        year_to_date: stats,
      },
    }
  );

  return devices;
};

// Test data setup helpers
export const insertTestDevices = async (type = "all") => {
  const group = await collections.groups.findOne({ parent_id: null });
  await collections.groups.insertOne(createTestLocation(group._id));
  const devices = testDevices(type);
  await collections.devices.insertMany(devices);
  return devices;
};

export const verifyLocationStats = async (locationId, overrides = {}) => {
  const periods = ["daily", "monthly", "yearly"];

  for (const period of periods) {
    const collectionKey = `locationStats${
      period.charAt(0).toUpperCase() + period.slice(1)
    }`;
    const result = await collections[collectionKey].findOne({
      location_id: locationId,
    });

    expect(result).not.toBeNull();

    const expectedStats = createExpectedLocationStats(period, overrides);
    console.log("result locationStats");
    console.log(result);
    console.log("expectedStats locationStats");
    console.log(expectedStats);
    expect(result).toMatchObject({
      ...expectedStats,
      _id: result._id,
      last_updated: result.last_updated,
    });
  }
};

export const verifyFlowEvents = async (locationId, overrides = []) => {
  const flowPeriods = ["daily", "monthly", "yearly"];

  for (const period of flowPeriods) {
    const collectionKey = `flowEvents${
      period.charAt(0).toUpperCase() + period.slice(1)
    }`;
    const cursor = collections[collectionKey].find({
      location_id: locationId,
    });

    for await (const doc of cursor) {
      expect(doc).not.toBeNull();

      const expectedFlowEvent = createExpectedFlowEvents(
        doc.device_type,
        overrides.find((override) => override.device_type === doc.device_type)
      );

      console.log("result locationStats");
      console.log(doc);
      console.log("expectedStats locationStats");
      console.log(expectedFlowEvent);

      expect(doc).toMatchObject({
        ...expectedFlowEvent,
        _id: doc._id,
        last_updated: doc.last_updated,
        serial_number: doc.serial_number,
      });
    }
  }
};
