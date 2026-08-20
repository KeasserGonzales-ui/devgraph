import neo4j, { Driver } from "neo4j-driver";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.COGNODB_URI;
const username = process.env.COGNODB_USERNAME;
const password = process.env.COGNODB_PASSWORD;

if (!uri || !username || !password) {
  throw new Error(
    "Missing CognoDB environment variables: COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD",
  );
}

const driver: Driver = neo4j.driver(
  uri,
  neo4j.auth.basic(username, password),
);

export default driver;