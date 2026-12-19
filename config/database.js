const { requireEnv, requireEnvInt } = require('./env');

function poolConfig() {
  return {
    max: requireEnvInt('DB_POOL_MAX'),
    min: 0,
    acquire: 30000,
    idle: 10000,
  };
}

function isLocalHost(host) {
  return host === 'localhost' || host === '127.0.0.1';
}

function shouldUseSsl(host) {
  const flag = String(process.env.DB_SSL || '').toLowerCase();
  if (flag === 'true') return true;
  if (flag === 'false') return false;
  return !isLocalHost(host);
}

function dialectOptionsFor(host) {
  const options = { charset: 'utf8mb4' };
  if (shouldUseSsl(host)) {
    options.ssl = {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    };
  }
  return options;
}

const dbHost = requireEnv('DB_HOST');

const sharedDialect = {
  dialect: 'mysql',
  dialectOptions: dialectOptionsFor(dbHost),
  logging: false,
};

const sharedDefine = {
  underscored: false,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

const dbCredentials = {
  username: requireEnv('DB_USER'),
  password: requireEnv('DB_PASSWORD'),
  host: dbHost,
  port: requireEnvInt('DB_PORT'),
};

const testConfig = {
  ...dbCredentials,
  database: requireEnv('DB_NAME_TEST'),
  dialect: 'mysql',
  logging: false,
};

if (String(process.env.DB_SSL || '').toLowerCase() === 'true') {
  testConfig.dialectOptions = dialectOptionsFor(dbHost);
}

module.exports = {
  development: {
    ...dbCredentials,
    database: requireEnv('DB_NAME'),
    ...sharedDialect,
    define: sharedDefine,
    pool: poolConfig(),
  },
  test: testConfig,
  production: {
    ...dbCredentials,
    database: requireEnv('DB_NAME'),
    ...sharedDialect,
    pool: poolConfig(),
  },
  benchmark: {
    ...dbCredentials,
    database: requireEnv('DB_NAME_BENCHMARK'),
    ...sharedDialect,
    define: sharedDefine,
    pool: poolConfig(),
  },
};
