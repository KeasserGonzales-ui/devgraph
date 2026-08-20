import driver from "../config/database";

const seedStatements = [
  {
    query: `
      MERGE (person:Person {id: $id})
      SET person.name = $name,
          person.role = $role
    `,
    parameters: {
      id: "person-001",
      name: "Keasser Dune",
      role: "Full Stack Developer",
    },
  },
  {
    query: `
      MERGE (project:Project {id: $id})
      SET project.name = $name,
          project.description = $description
    `,
    parameters: {
      id: "project-001",
      name: "DevGraph",
      description: "A graph-based developer portfolio and knowledge platform.",
    },
  },
  {
    query: `
      MERGE (technology:Technology {id: $id})
      SET technology.name = $name,
          technology.category = $category
    `,
    parameters: {
      id: "technology-001",
      name: "TypeScript",
      category: "Programming Language",
    },
  },
  {
    query: `
      MATCH (person:Person {id: "person-001"})
      MATCH (project:Project {id: "project-001"})
      MERGE (person)-[:WORKED_ON]->(project)
    `,
    parameters: {},
  },
  {
    query: `
      MATCH (project:Project {id: "project-001"})
      MATCH (technology:Technology {id: "technology-001"})
      MERGE (project)-[:USES]->(technology)
    `,
    parameters: {},
  },
];

export async function seedGraph(): Promise<void> {
  const session = driver.session();

  try {
    for (const statement of seedStatements) {
      await session.run(statement.query, statement.parameters);
    }

    console.log("✅ DevGraph seed completed");
  } finally {
    await session.close();
  }
}