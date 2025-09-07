import { describe, it, expect } from "vitest";
import { setupTestEnvironment, invokeLambda } from "./test-setup.js";
import {
  assertAggregationResults,
  insertTestDevices,
  updateDeviceWithStats,
  verifyFlowEvents,
  verifyLocationStats,
} from "./test-helpers.js";

// Initialize test environment
setupTestEnvironment();

describe("T3: Single Device Aggregation", () => {
  describe("T3.1: Shower device scenarios", () => {
    it("T3.1.1: should aggregate shower device with normal usage flow event", async () => {
      const devices = await insertTestDevices("shower");

      await updateDeviceWithStats(devices, "Shower");

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertAggregationResults(devices[0].location_id);
    });

    it("T3.1.2: should aggregate shower device with over limit flow event", async () => {
      const devices = await insertTestDevices("shower");

      await updateDeviceWithStats(devices, "Shower", {
        normal_use: 50000,
        over_limit: 20000,
      });

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertAggregationResults(devices[0].location_id);
    });

    it("T3.1.3: should aggregate shower device with consecutive normal usage flow events", async () => {
      const devices = await insertTestDevices("shower");

      await updateDeviceWithStats(devices, "Shower", { normal_use: 2000 });

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await updateDeviceWithStats(devices, "Shower", { normal_use: 4000 });

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 4000, over_limit: 0 },
        toilet: { leak: 0, normal_use: 0 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Shower",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 0,
        },
      ]);
    });

    it("T3.1.4: should aggregate shower device with consecutive normal usage and over limit flow events", async () => {
      const devices = await insertTestDevices("shower");

      await updateDeviceWithStats(devices, "Shower", {
        normal_use: 2000,
        over_limit: 1000,
      });

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await updateDeviceWithStats(devices, "Shower", {
        normal_use: 4000,
        over_limit: 2000,
      });

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 4000, over_limit: 2000 },
        toilet: { leak: 0, normal_use: 0 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Shower",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 2000,
        },
      ]);
    });
  });

  describe("T3.2: Toilet device scenarios", () => {
    it("T3.2.1: should aggregate toilet device with normal usage flow event", async () => {
      const devices = await insertTestDevices("toilet");

      await updateDeviceWithStats(devices, "Toilet");

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertAggregationResults();
    });

    it("T3.2.2: should aggregate toilet device with leak flow event", async () => {
      const devices = await insertTestDevices("toilet");

      await updateDeviceWithStats(devices, "Toilet", {
        normal_use: 0,
        over_limit: 50000,
      });

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertAggregationResults(devices[0].location_id);
    });

    it("T3.2.3: should aggregate toilet device with consecutive normal usage flow events", async () => {
      const devices = await insertTestDevices("toilet");

      await updateDeviceWithStats(devices, "Toilet");

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await updateDeviceWithStats(devices, "Toilet", { normal_use: 4000 });

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 0, over_limit: 0 },
        toilet: { leak: 0, normal_use: 4000 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Toilet",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 0,
        },
      ]);
    });

    it("T3.2.4: should aggregate toilet device with consecutive normal usage and leak flow events", async () => {
      const devices = await insertTestDevices("toilet");

      await updateDeviceWithStats(devices, "Toilet", {
        normal_use: 0,
        over_limit: 2000,
      });

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await updateDeviceWithStats(devices, "Toilet", {
        normal_use: 0,
        over_limit: 4000,
      });

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 0, over_limit: 0 },
        toilet: { leak: 4000, normal_use: 0 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Toilet",
          total_leak: 4000,
          total_normal_use: 0,
          total_over_limit: 0,
        },
      ]);
    });
  });
});
