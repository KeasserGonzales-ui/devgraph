import driver from "../config/database";

const schemaStatements = [
  "CREATE CONSTRAINT person_id_unique IF NOT EXISTS FOR (n:Person) REQUIRE n.id IS UNIQUE",
  "CREATE CONSTRAINT project_id_unique IF NOT EXISTS FOR (n:Project) REQUIRE n.id IS UNIQUE",
  "CREATE CONSTRAINT technology_id_unique IF NOT EXISTS FOR (n:Technology) REQUIRE n.id IS UNIQUE",
];

export async function initializeGraphSchema(): Promise<void> {
  const session = driver.session();

  try {
    for (const statement of schemaStatements) {
      await session.run(statement);
    }

    console.log("✅ DevGraph schema initialized");
  } finally {
    await session.close();
  }
}