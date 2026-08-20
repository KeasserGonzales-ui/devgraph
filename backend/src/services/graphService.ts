import driver from "../config/database";

export async function runGraphQuery<T = unknown>(
  query: string,
  parameters: Record<string, unknown> = {},
): Promise<T[]> {
  const session = driver.session();

  try {
    const result = await session.run(query, parameters);

    return result.records.map((record) => record.toObject() as T);
  } finally {
    await session.close();
  }
}