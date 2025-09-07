# Integration Test Project for AWS Lambda and MongoDB Atlas

This project provides an integration testing framework for an AWS Lambda function that interacts with a MongoDB Atlas database. It leverages Vitest for the testing environment, `@aws-sdk/client-lambda` to invoke the Lambda function, and `dotenv` for managing environment variables.

## Description

Developing serverless applications often involves interactions with various cloud services. This repository demonstrates a robust approach to integration testing, ensuring that your AWS Lambda functions correctly communicate with and manipulate data in your MongoDB Atlas cluster. By simulating real-world scenarios, these tests help catch issues early in the development cycle, leading to more reliable deployments.

## Features

- **Vitest Framework:** Fast and modern testing framework for JavaScript/TypeScript projects.
- **AWS Lambda Invocation:** Directly invokes your AWS Lambda function during tests, mimicking actual API Gateway or event triggers.
- **MongoDB Atlas Interaction:** Connects to a MongoDB Atlas cluster to set up test data and verify outcomes.
- **Environment Variable Management:** Uses `dotenv` for secure and easy management of sensitive credentials and configuration.
- **Clear Project Structure:** Organized for maintainability and scalability.

## Prerequisites

Before you begin, ensure you have the following installed and configured:

- **Node.js (v18 or higher):** [Download Node.js](https://nodejs.org/)
- **npm or Yarn:** Package manager for Node.js.
- **AWS Account:** With permissions to invoke Lambda functions.
- **AWS CLI Configured:** Ensure your `~/.aws/credentials` file is set up with appropriate access keys.
- **MongoDB Atlas Cluster:** A running MongoDB Atlas cluster.
- **AWS Lambda Function:** An existing AWS Lambda function that this project will test.

## Installation

1.  **Clone the repository:**

    ```bash
    git clone <your-repo-url>
    cd <your-repo-name>
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

## Configuration

This project uses `dotenv` to manage environment variables.

1.  **Create and configure your `.env` file:**
    First, create a file named `.env.example` in the root directory of your project with the following content:

    ```
    MONGODB_URI=
    AWS_ACCESS_KEY_ID=
    AWS_SECRET_ACCESS_KEY=
    AWS_LAMBDA_NAME=
    AWS_REGION=
    MONGODB_DB_NAME=
    MONGODB_COLLECTION_NAME=
    ```

    Then, **rename** this file from `.env.example` to `.env`.

2.  **Populate environment variables:**
    Open the newly renamed `.env` file and fill in the values for each variable:

    ```
    # AWS Configuration
    AWS_REGION=your-aws-region # e.g., us-east-1
    AWS_ACCESS_KEY_ID=your-aws-access-key-id
    AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
    AWS_LAMBDA_NAME=your-lambda-function-name # The name of the Lambda function to test

    # MongoDB Atlas Configuration
    MONGODB_URI=your-mongodb-atlas-connection-string # e.g., mongodb+srv://user:password@cluster.mongodb.net/testdb?retryWrites=true&w=majority
    MONGODB_DB_NAME=your-database-name # The name of the database to use for tests
    MONGODB_COLLECTION_NAME=your-collection-name # The name of the collection to use for tests
    ```

    **Important Security Note:** Never commit your `.env` file to version control (e.g., Git). It should be included in your `.gitignore` file.

## File Structure

Here's an overview of the key files and their roles in this project:

- **`test-setup.js`** - **Core Setup & Configuration**

  - Handles database connections and initialization.
  - Manages collection setup and teardown.
  - Contains environment setup hooks (`beforeAll`, `afterAll`, `beforeEach`).
  - Provides a utility for Lambda invocation.

- **`test-data.js`** - **Test Data & Factories**

  - Defines factory functions for creating test devices.
  - Includes pre-built test devices for common scenarios.
  - Facilitates test statistics creation.
  - Generates expected data for assertions.

- **`test-helpers.js`** - **Reusable Helper Functions**

  - Contains assertion helpers like `assertNoAggregationResults` and `assertAggregationResults`.
  - Provides utilities for device manipulation.
  - Includes helpers for common database operations.

- **Test Scenario Files:**

  - **`no-aggregation.test.js`** - Tests specifically designed for scenarios where no aggregation is expected.
  - **`single-device.test.js`** - Tests focusing on the aggregation of individual devices.
  - **`multiple-device.test.js`** - Tests covering scenarios involving aggregation across multiple devices.

- **`aggregation.test.js`** - **Main Entry Point**
  - This file imports all individual test suites.
  - It serves as the primary test runner for the entire test suite.

## Running Tests

To execute the entire integration tests suite:

```bash
npm test -- aggregation.test.js
```

Or run individual test files:

```bash
npm test -- no-aggregation.test.js
npm test -- single-device.test.js
npm test -- multiple-device.test.js
```
