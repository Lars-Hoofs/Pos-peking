import sql from "mssql";

export interface DatabaseSettings {
  server: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

export type SqlParameters = Readonly<Record<string, string | number | Date | null>>;

export interface SqlRunner {
  query<Row>(text: string, parameters?: SqlParameters): Promise<Row[]>;
}

const connectTimeoutMs = 3_000;
const requestTimeoutMs = 5_000;

export class Database implements SqlRunner {
  private readonly pool: sql.ConnectionPool;

  constructor(settings: DatabaseSettings) {
    this.pool = new sql.ConnectionPool({
      server: settings.server,
      port: settings.port,
      database: settings.database,
      user: settings.user,
      password: settings.password,
      connectionTimeout: connectTimeoutMs,
      requestTimeout: requestTimeoutMs,
      options: { encrypt: true, trustServerCertificate: true },
    });
  }

  async connect(): Promise<void> {
    await this.pool.connect();
  }

  async close(): Promise<void> {
    await this.pool.close();
  }

  query<Row>(text: string, parameters: SqlParameters = {}): Promise<Row[]> {
    return run<Row>(this.pool.request(), text, parameters);
  }

  async inTransaction<Result>(work: (runner: SqlRunner) => Promise<Result>): Promise<Result> {
    const transaction = new sql.Transaction(this.pool);
    await transaction.begin();
    let result: Result;
    try {
      result = await work({
        query: (text, parameters = {}) => run(new sql.Request(transaction), text, parameters),
      });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
    await transaction.commit();
    return result;
  }
}

async function run<Row>(request: sql.Request, text: string, parameters: SqlParameters): Promise<Row[]> {
  for (const [name, value] of Object.entries(parameters)) {
    request.input(name, value);
  }
  const result = await request.query<Row>(text);
  return result.recordset ?? [];
}
