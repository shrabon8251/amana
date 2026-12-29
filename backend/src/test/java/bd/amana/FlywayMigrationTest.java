package bd.amana;

import org.flywaydb.core.Flyway;
import org.h2.jdbcx.JdbcDataSource;
import org.junit.jupiter.api.Test;

import java.sql.Connection;

import static org.assertj.core.api.Assertions.assertThat;

/** Proves V1__init.sql is valid SQL: it migrates cleanly against H2 in
 *  MySQL mode and creates the core tables. (No MySQL server exists in this
 *  sandbox, so the migration cannot be run against real MySQL here.) */
class FlywayMigrationTest {

    @Test
    void v1MigratesAndCreatesCoreTables() throws Exception {
        var ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:flywaytest;MODE=MySQL;DB_CLOSE_DELAY=-1");
        ds.setUser("sa");
        var result = Flyway.configure().dataSource(ds)
                .locations("classpath:db/migration").target("1").load().migrate();
        assertThat(result.migrationsExecuted).isEqualTo(1);
        var upgrade = Flyway.configure().dataSource(ds).load().migrate();
        assertThat(upgrade.migrationsExecuted).isEqualTo(1);
        try (var conn = ds.getConnection();
             var columns = conn.getMetaData().getColumns(null, "PUBLIC", "RECORDS", "PRIVATE_BY_CHOICE")) {
            assertThat(columns.next()).isTrue();
        }

        try (Connection conn = ds.getConnection();
             var stmt = conn.createStatement();
             var rs = stmt.executeQuery(
                     "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES "
                             + "WHERE TABLE_SCHEMA = 'PUBLIC'")) {
            var actual = new java.util.HashSet<String>();
            while (rs.next()) actual.add(rs.getString(1));
            // 17 app tables (V1) + flyway_schema_history (created by Flyway itself)
            assertThat(actual).containsExactlyInAnyOrder(
                    "USERS", "FAMILIES", "FAMILY_MEMBERS", "INVITATIONS",
                    "EMERGENCY_CONTACTS", "RECORDS", "DOCUMENTS", "PERMISSIONS",
                    "PERMISSION_ACTIONS", "ACCESS_REQUESTS", "AUDIT_ENTRIES",
                    "NOTIFICATIONS", "CHECK_INS", "AI_CONVERSATIONS", "AI_MESSAGES",
                    "AI_MESSAGE_SOURCES", "ACTION_TASKS", "flyway_schema_history");
        }
    }
}
