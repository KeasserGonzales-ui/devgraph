import { seedGraph } from "./services/graphSeedService";

seedGraph()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ DevGraph seed failed:", error);
    process.exit(1);
  });
