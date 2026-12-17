import { Sequelize } from "sequelize";
import { readDatabaseUrl } from "../config/env";

// Crea una única conexión reutilizable a PostgreSQL; los modelos se agregarán en otro paso.
const connectionUrl = readDatabaseUrl();
const usesNeon = new URL(connectionUrl).hostname.endsWith(".neon.tech");

export const sequelize = new Sequelize(connectionUrl, {
  dialect: "postgres",
  // Sequelize necesita TLS explícito para Neon; PostgreSQL local conserva su configuración.
  ...(usesNeon ? { dialectOptions: { ssl: { rejectUnauthorized: true } } } : {}),
  logging: false,
});
