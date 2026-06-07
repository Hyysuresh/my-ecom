# PostgreSQL Migration Notes

This backend now uses PostgreSQL through the `pg` connection pool.

## Local Setup

1. Create a local database:

```bash
createdb surmuk
```

2. Set the backend environment:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/surmuk
PG_POOL_MAX=20
PG_IDLE_TIMEOUT_MS=30000
PG_CONNECT_TIMEOUT_MS=5000
```

3. Start the backend:

```bash
npm run dev
```

The app creates tables, indexes, and seed products at boot.

## How To Work With PostgreSQL In A Company

1. Understand the feature and data access pattern.
   - What tables are read or written?
   - What query filters are common?
   - What must be transactional?

2. Design the schema.
   - Use primary keys.
   - Add foreign keys for ownership.
   - Keep money and inventory updates consistent.
   - Store audit timestamps.

3. Write migrations.
   - Never edit production DB manually.
   - Migrations must be repeatable and reviewable.
   - Keep rollback strategy in mind.

4. Add indexes for real queries.
   - Product listing: active, category, price, created date.
   - Orders: status, created date, customer email.
   - Sessions: account id and token.

5. Use transactions for business-critical writes.
   - Checkout must lock stock rows with `FOR UPDATE`.
   - Insert order and decrement stock in one transaction.
   - If any step fails, rollback.

6. Use connection pooling.
   - Backend should reuse DB connections.
   - Too many app instances without pooling can overload PostgreSQL.
   - For AWS RDS, consider RDS Proxy or PgBouncer.

7. Monitor.
   - Slow queries.
   - Connection count.
   - Deadlocks.
   - CPU, memory, disk, IOPS.
   - Query latency and error rate.

8. Backup and recovery.
   - Enable automated backups.
   - Test restore process.
   - Use separate dev/staging/prod databases.

## Production Notes

- Use AWS RDS PostgreSQL or Aurora PostgreSQL.
- Use private subnets for the DB.
- Allow DB access only from backend security group.
- Use SSL in production connection string when required.
- Keep `DATABASE_URL` in secrets manager or deployment environment, not in Git.
