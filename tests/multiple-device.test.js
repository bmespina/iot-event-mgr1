import { describe, it, expect } from "vitest";
import { setupTestEnvironment, invokeLambda } from "./test-setup.js";
import {
  insertTestDevices,
  updateDeviceWithStats,
  updateMultipleDevicesWithStats,
  verifyFlowEvents,
  verifyLocationStats,
} from "./test-helpers.js";

// Initialize test environment
setupTestEnvironment();

describe("T1: Multiple Device Aggregation", () => {
  describe("T1.1: Single Lambda Invocation", () => {
    it("T1.1.1: should aggregate both shower and toilet devices with normal usage", async () => {
      const devices = await insertTestDevices();

      await updateMultipleDevicesWithStats(devices, ["Shower", "Toilet"]);

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id);

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id);
    });

    it("T1.1.2: should aggregate both shower and toilet devices with different usage patterns", async () => {
      const devices = await insertTestDevices();

      // Update shower with over limit
      await updateDeviceWithStats(devices, "Shower", {
        normal_use: 5000,
        over_limit: 15000,
      });

      // Update toilet with leak scenario
      await updateDeviceWithStats(devices, "Toilet", {
        normal_use: 0,
        over_limit: 25000,
      });

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 5000, over_limit: 15000 },
        toilet: { leak: 25000, normal_use: 0 },
      });

      await new Promise((resolve) => setTimeout(resolve, 15000));

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Shower",
          total_leak: 0,
          total_normal_use: 5000,
          total_over_limit: 15000,
        },
        {
          device_type: "Toilet",
          total_leak: 25000,
          total_normal_use: 0,
          total_over_limit: 0,
        },
      ]);
      await new Promise((resolve) => setTimeout(resolve, 15000));
    });

    it("T1.1.3: should aggregate both shower and toilet devices with consecutive normal usage flow events", async () => {
      const devices = await insertTestDevices();

      await updateDeviceWithStats(devices, "Shower", { normal_use: 2000 });
      await updateDeviceWithStats(devices, "Toilet", { normal_use: 2000 });

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await updateDeviceWithStats(devices, "Shower", { normal_use: 4000 });
      await updateDeviceWithStats(devices, "Toilet", { normal_use: 4000 });

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 4000, over_limit: 0 },
        toilet: { leak: 0, normal_use: 4000 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Shower",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 0,
        },
        {
          device_type: "Toilet",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 0,
        },
      ]);
    });

    it("T1.1.4: should aggregate both shower and toilet devices with consecutive normal usage and over limit flow events", async () => {
      const devices = await insertTestDevices();

      await updateDeviceWithStats(devices, "Shower", {
        normal_use: 2000,
        over_limit: 1000,
      });
      await updateDeviceWithStats(devices, "Toilet", {
        normal_use: 0,
        over_limit: 2000,
      });

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      await updateDeviceWithStats(devices, "Shower", {
        normal_use: 4000,
        over_limit: 2000,
      });
      await updateDeviceWithStats(devices, "Toilet", {
        normal_use: 0,
        over_limit: 4000,
      });

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 4000, over_limit: 2000 },
        toilet: { leak: 4000, normal_use: 0 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Shower",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 2000,
        },
        {
          device_type: "Toilet",
          total_leak: 4000,
          total_normal_use: 0,
          total_over_limit: 0,
        },
      ]);
    });
  });

  describe("T1.2: Multiple Lambda Invocation", () => {
    it("T1.2.1: should aggregate both shower and toilet devices with normal usage", async () => {
      const devices = await insertTestDevices();

      await updateMultipleDevicesWithStats(devices, ["Shower", "Toilet"]);

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id);

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id);
    });

    it("T1.2.2: should aggregate both shower and toilet devices with different usage patterns", async () => {
      const devices = await insertTestDevices();

      // Update shower with over limit
      await updateMultipleDevicesWithStats(devices, ["Shower"], {
        normal_use: 5000,
        over_limit: 15000,
      });

      // Update toilet with leak scenario
      await updateMultipleDevicesWithStats(devices, ["Toilet"], {
        normal_use: 0,
        over_limit: 25000,
      });

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 5000, over_limit: 15000 },
        toilet: { leak: 25000, normal_use: 0 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Shower",
          total_leak: 0,
          total_normal_use: 5000,
          total_over_limit: 15000,
        },
        {
          device_type: "Toilet",
          total_leak: 25000,
          total_normal_use: 0,
          total_over_limit: 0,
        },
      ]);
    });

    it("T1.2.3: should aggregate both shower and toilet devices with consecutive normal usage flow events", async () => {
      const devices = await insertTestDevices();

      await updateDeviceWithStats(devices, "Shower", { normal_use: 2000 });
      await updateDeviceWithStats(devices, "Toilet", { normal_use: 2000 });

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      await updateDeviceWithStats(devices, "Shower", { normal_use: 4000 });
      await updateDeviceWithStats(devices, "Toilet", { normal_use: 4000 });

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 4000, over_limit: 0 },
        toilet: { leak: 0, normal_use: 4000 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Shower",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 0,
        },
        {
          device_type: "Toilet",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 0,
        },
      ]);
    });

    it("T1.2.4: should aggregate both shower and toilet devices with consecutive normal usage and over limit flow events", async () => {
      const devices = await insertTestDevices();

      await updateDeviceWithStats(devices, "Shower", {
        normal_use: 2000,
        over_limit: 1000,
      });
      await updateDeviceWithStats(devices, "Toilet", {
        normal_use: 0,
        over_limit: 2000,
      });

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      await updateDeviceWithStats(devices, "Shower", {
        normal_use: 4000,
        over_limit: 2000,
      });
      await updateDeviceWithStats(devices, "Toilet", {
        normal_use: 0,
        over_limit: 4000,
      });

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);
      await new Promise((resolve) => setTimeout(resolve, 15000));

      // Verify location stats for all periods
      await verifyLocationStats(devices[0].location_id, {
        shower: { normal_use: 4000, over_limit: 2000 },
        toilet: { leak: 4000, normal_use: 0 },
      });

      // Verify flow events for all periods and devices
      await verifyFlowEvents(devices[0].location_id, [
        {
          device_type: "Shower",
          total_leak: 0,
          total_normal_use: 4000,
          total_over_limit: 2000,
        },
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
