import driver from "../config/database";

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await driver.verifyConnectivity();
    return true;
  } catch (error) {
    console.error("CognoDB health check failed:", error);
    return false;
  }
}