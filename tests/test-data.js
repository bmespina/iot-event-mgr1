import { ObjectId } from "mongodb";
import { faker } from "@faker-js/faker";

// Test constants
export let TEST_LOCATION_ID = new ObjectId();
let TEST_REPEATER_ID = new ObjectId();

// Location factory function
export const createTestLocation = (parentId) => {
  TEST_LOCATION_ID = new ObjectId();
  return {
    _id: TEST_LOCATION_ID,
    name: faker.company.name(),
    address1: faker.location.streetAddress(),
    address2: faker.location.secondaryAddress(),
    city: faker.location.city(),
    state: faker.location.state(),
    postal_code: faker.location.zipCode(),
    country: faker.location.country(),
    timezone: faker.location.timeZone(),
    latitude: faker.location.latitude(),
    longitude: faker.location.longitude(),
    image_id: "",
    is_active: true,
    is_location: true,
    location_type_id: null,
    issues_count: 0,
    additional: {},
    country_code: faker.location.countryCode(),
    state_code: faker.location.state({ abbreviated: true }),
    apartment_room_number: "",
    use_parent_location: false,
    notification: true,
    created: new Date(),
    updated: new Date(),
    parent_id: parentId,
  };
};

// Device factory function
export const createTestDevice = (id, type, overrides = {}) => {
  const baseDevice = {
    name: null,
    description: null,
    fw_ver: overrides.fw_ver || null,
    fw_build: null,
    fw_sha: overrides.fw_sha || null,
    device_parent_id: null,
    virtual: false,
    notification: true,
    location_id: TEST_LOCATION_ID,
    status: 1,
    active: true,
    configured: true,
    provisioned: true,
    created: new Date(),
    updated: new Date(),
    last_updated: new Date(),
    year_to_date: null,
    today: null,
    month_to_month: null,
    ...overrides,
  };

  // Type-specific configurations
  const typeConfigs = {
    repeater: {
      _id: id,
      serial_number: faker.helpers.replaceSymbols("AQ910RPD########"),
      device_type_model_id: new ObjectId("680b6289c5e2fa23293cd0b6"),
      fw_ver: "0.4.74",
      fw_sha: "70ca3f060000003233343034330000ad70ca3f11",
      interfaces: {
        wifi: {
          mac_addr: "",
          ap_addr: "",
          ap_ssid: "Sam 2.4",
          ap_ip: "198.254.168.192",
          ip_mode: "dhcp",
          country: "",
          txpwr: 0,
          rssi: -127,
        },
      },
      device_status: {},
      open_issues: [],
      manuf_date: "00/00/0000",
      model: "AQ910",
      connection_timestamp: 0,
    },
    shower: {
      _id: id,
      serial_number: faker.helpers.replaceSymbols("AQ300SHD########"),
      device_type_model_id: new ObjectId("680b6289c5e2fa23293cd0b2"),
      device_type: "Shower",
      fw_ver: "0.9.29",
      fw_sha: "0000000000000000000000000000000000000000",
      settings: {
        usage_limit_on: 0,
        usage_limit_on_last_update: new Date(),
        usage_alert_limit: 0,
        usage_alert_limit_last_update: new Date(),
        usage_limit: 0,
        usage_limit_last_update: new Date(),
        time_alert_limit: 0,
        time_alert_limit_last_update: new Date(),
        time_limit_on: 0,
        time_limit_on_last_update: new Date(),
        time_limit: 0,
        time_limit_last_update: new Date(),
      },
      battery_status: {},
      flow_status: {},
      last_flow_event: {},
      manuf_date: "00/00/0000",
      model: "AQ300",
    },
    toilet: {
      _id: id,
      serial_number: faker.helpers.replaceSymbols("AQ100WCD########"),
      device_type_model_id: new ObjectId("680b6289c5e2fa23293cd0b4"),
      device_type: "Toilet",
      fw_ver: "0.9.29",
      fw_sha: "0000000000000000000000000000000000000000",
      settings: {
        tank_size: 0,
        tank_size_last_update: new Date(),
        fill_time: 0,
        fill_time_last_update: new Date(),
        max_fill_time: 0,
        max_fill_time_last_update: new Date(),
      },
      battery_status: {},
      flow_status: {},
      last_flow_event: {},
      manuf_date: "00/00/0000",
      model: "AQ100",
    },
  };

  // Add common fields for shower and toilet
  if (type === "shower" || type === "toilet") {
    typeConfigs[type] = {
      ...typeConfigs[type],
      interfaces: {
        wifi: {
          mac_addr: "",
          ap_addr: "",
          ap_ssid: "",
          ap_ip: "",
          ip_mode: "",
          country: "",
          rssi: -127,
        },
        ble: {
          mac_addr: "",
          tx_pwr: 0,
          rssi: 0,
        },
      },
      device_status: {},
      open_issues: [],
      last_issue: null,
      sensors: null,
      device_parent_id: TEST_REPEATER_ID,
      name:
        type === "shower"
          ? typeConfigs.shower.serial_number
          : typeConfigs.toilet.serial_number,
    };
  } else {
    TEST_REPEATER_ID = id;
    typeConfigs[type] = {
      ...typeConfigs[type],
      name: typeConfigs.repeater.serial_number,
    };
  }

  return { ...baseDevice, ...typeConfigs[type] };
};

// Pre-built test devices
export const testDevices = (type = "all") => {
  if (type === "all") {
    return [
      createTestDevice(new ObjectId(), "repeater"),
      createTestDevice(new ObjectId(), "shower"),
      createTestDevice(new ObjectId(), "toilet"),
    ];
  } else {
    return [createTestDevice(new ObjectId(), type)];
  }
};

// Test stats factory
export const createTestStats = ({
  normal_use = 2000,
  over_limit = 0,
  duration = 100,
  count = 5,
} = {}) => ({
  normal_use,
  over_limit,
  avg_cumulative_flow: 0,
  avg_cumulative_duration: 0,
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
  day: new Date().getDate(),
  total_pulses: 0,
  duration,
  count,
});

// Expected data factories
export const createExpectedLocationStats = (period, overrides = {}) => {
  const currentDate = new Date();
  const baseExpected = {
    location_id: TEST_LOCATION_ID,
    shower: { normal_use: 2000, over_limit: 0 },
    toilet: { leak: 0, normal_use: 2000 },
    ...overrides,
  };

  switch (period) {
    case "daily":
      return {
        ...baseExpected,
        day: currentDate.getDate(),
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
      };
    case "monthly":
      return {
        ...baseExpected,
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
      };
    case "yearly":
      return {
        ...baseExpected,
        year: currentDate.getFullYear(),
      };
  }
};

export const createExpectedFlowEvents = (deviceType, overrides = {}) => {
  const currentDate = new Date();
  return {
    day: currentDate.getDate(),
    device_type: deviceType,
    location_id: TEST_LOCATION_ID,
    month: currentDate.getMonth() + 1,
    event_count: 5,
    total_duration: 100,
    total_leak: 0,
    total_normal_use: 2000,
    total_over_limit: 0,
    total_pulses: 0,
    year: currentDate.getFullYear(),
    ...overrides,
  };
};
