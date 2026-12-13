import type { PortalTransactionV1 } from '../../../shared/student-portal-contracts/ports-v1';
import {
  portalStoreV1,
  type StudentPortalPostgresSqlV1,
} from '../../../server/student-portal/persistence/postgres-persistence-v1';

/** One transaction with the Portal's store over it, as the server's own callers open it. */
export const storeTransactionV1 = <T>(
  sql: StudentPortalPostgresSqlV1,
  operation: (store: PortalTransactionV1) => Promise<T>,
): Promise<T> => sql.begin((tx) => operation(portalStoreV1(tx)));
