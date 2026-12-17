require("dotenv/config");

const connectionUrl = process.env.DATABASE_URL;
const usesNeon = connectionUrl && new URL(connectionUrl).hostname.endsWith(".neon.tech");

// Configura la conexión que Sequelize CLI usa para migraciones y seeders.
module.exports = {
  development: {
    use_env_variable: "DATABASE_URL",
    dialect: "postgres",
    ...(usesNeon ? { dialectOptions: { ssl: { rejectUnauthorized: true } } } : {}),
    seederStorage: "sequelize",
  },
};
