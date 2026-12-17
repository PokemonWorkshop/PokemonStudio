/**
 * Select the migrations applicable to a project, preserving the registry order.
 */
export const selectMigrations = <T extends { version: string }>(migrations: T[], projectVersion: string): T[] =>
  migrations.filter((migration) => migration.version.localeCompare(projectVersion, undefined, { numeric: true }) !== -1);
