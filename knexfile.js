// Knex configuration.
//
// `development` targets the local SQL Server Express instance described by
// DATABASE_CONNECTION_STRING (an ADO.NET-style connection string) in `.env`.
// The previous SQLite setup is kept as the `sqlite` environment
// (run with `npx knex --env sqlite ...`).

// Load `.env` (gitignored) when present. Requires Node 20.12+ / 21.7+.
if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile();
  } catch {
    // No .env file; rely on variables already set in the environment.
  }
}

const DEFAULT_CONNECTION_STRING =
  'Server=localhost\\SQLEXPRESS01;Database=master;Trusted_Connection=True;';

/**
 * Parses an ADO.NET-style SQL Server connection string into Knex/tedious
 * connection settings.
 *
 * Supports `Server=host`, `Server=host\INSTANCE`, `Server=host,port`,
 * `Database`/`Initial Catalog`, `User Id`/`Password`, `Encrypt`,
 * `TrustServerCertificate` and `Trusted_Connection`/`Integrated Security`.
 *
 * tedious (the driver Knex uses for SQL Server) cannot pick up the current
 * Windows login automatically, so a trusted connection is made with NTLM using
 * DATABASE_DOMAIN, DATABASE_USER and DATABASE_PASSWORD from the environment.
 *
 * @param {string} connectionString - The connection string to parse.
 * @returns {import('knex').Knex.MsSqlConnectionConfig} Knex mssql connection settings.
 */
function parseMsSqlConnectionString(connectionString) {
  const parts = {};
  for (const segment of connectionString.split(';')) {
    const index = segment.indexOf('=');
    if (index === -1) continue;
    const key = segment.slice(0, index).trim().toLowerCase().replace(/[\s_]/g, '');
    parts[key] = segment.slice(index + 1).trim();
  }

  const isTrue = (value) => /^(true|yes|sspi)$/i.test(value ?? '');

  const rawServer = (parts.server || parts.datasource || parts.address || 'localhost').replace(/^tcp:/i, '');
  const [hostAndInstance, port] = rawServer.split(',');
  const [host, instanceName] = hostAndInstance.split('\\');

  // Node resolves `localhost` to IPv6 (::1) first, but SQL Server Browser and
  // SQL Express listen on IPv4, so use the IPv4 loopback address explicitly.
  const isLocalHost = ['.', '(local)', 'localhost'].includes(host.toLowerCase());

  const settings = {
    server: isLocalHost ? '127.0.0.1' : host,
    database: parts.database || parts.initialcatalog,
    options: {
      // Local dev instances use a self-signed certificate.
      encrypt: parts.encrypt ? isTrue(parts.encrypt) : false,
      trustServerCertificate: parts.trustservercertificate ? isTrue(parts.trustservercertificate) : true,
    },
  };

  if (instanceName) {
    // Resolved through the SQL Server Browser service (UDP 1434).
    settings.options.instanceName = instanceName;
  } else if (port) {
    settings.port = Number(port);
  }

  if (isTrue(parts.trustedconnection) || isTrue(parts.integratedsecurity)) {
    settings.type = 'ntlm';
    settings.domain = process.env.DATABASE_DOMAIN || process.env.USERDOMAIN;
    settings.userName = process.env.DATABASE_USER || process.env.USERNAME;
    settings.password = process.env.DATABASE_PASSWORD;
  } else {
    settings.userName = parts.userid || parts.uid || parts.user;
    settings.password = parts.password || parts.pwd || process.env.DATABASE_PASSWORD;
  }

  return settings;
}

/**
 * @type { Object.<string, import("knex").Knex.Config> }
 */
module.exports = {

  development: {
    client: 'mssql',
    connection: parseMsSqlConnectionString(
      process.env.DATABASE_CONNECTION_STRING || DEFAULT_CONNECTION_STRING
    ),
    pool: {
      min: 0,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  },

  sqlite: {
    client: 'sqlite3',
    connection: {
      filename: './dev.sqlite3'
    },
    useNullAsDefault: true
  },

  staging: {
    client: 'postgresql',
    connection: {
      database: 'my_db',
      user:     'username',
      password: 'password'
    },
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  },

  production: {
    client: 'postgresql',
    connection: {
      database: 'my_db',
      user:     'username',
      password: 'password'
    },
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  }

};

module.exports.parseMsSqlConnectionString = parseMsSqlConnectionString;
