import { describe, it, expect } from "vitest";
import { setupTestEnvironment, invokeLambda } from "./test-setup.js";
import {
  assertNoAggregationResults,
  insertTestDevices,
} from "./test-helpers.js";

// Initialize test environment
setupTestEnvironment();

describe("T2: No Aggregation Scenarios", () => {
  describe("T2.1: Single Lambda Invocation", () => {
    it("T2.1.1: should not aggregate when no flow events exist for any device", async () => {
      const devices = await insertTestDevices();

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertNoAggregationResults(devices[0].location_id);
    });

    it("T2.1.2: should not aggregate shower device with no flow events", async () => {
      const devices = await insertTestDevices();

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertNoAggregationResults(devices[0].location_id);
    });

    it("T2.1.3: should not aggregate toilet device with no flow events", async () => {
      const devices = await insertTestDevices();

      const response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertNoAggregationResults(devices[0].location_id);
    });
  });

  describe("T2.2: Mutiple Lambda Invocation", () => {
    it("T2.2.1: should not aggregate when no flow events exist for any device", async () => {
      const devices = await insertTestDevices();

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertNoAggregationResults(devices[0].location_id);
    });

    it("T2.2.2: should not aggregate shower device with no flow events", async () => {
      const devices = await insertTestDevices();

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertNoAggregationResults(devices[0].location_id);
    });

    it("T2.2.3: should not aggregate toilet device with no flow events", async () => {
      const devices = await insertTestDevices();

      let response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      response = await invokeLambda();
      expect(response.StatusCode).toBe(202);

      await assertNoAggregationResults(devices[0].location_id);
    });
  });
});
