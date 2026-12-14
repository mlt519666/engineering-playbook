import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** Destructive within the dedicated empty test database only. Not a load test. */
public final class JdbcAllocationCheck {
    private static Connection connect() throws SQLException {
        Connection connection = DriverManager.getConnection(
                System.getenv("PLAYBOOK_JDBC_URL"),
                System.getenv("PLAYBOOK_DB_USER"), System.getenv("PLAYBOOK_DB_PASSWORD"));
        connection.setTransactionIsolation(Connection.TRANSACTION_READ_COMMITTED);
        return connection;
    }

    public static void main(String[] args) throws Exception {
        if (!"1".equals(System.getenv("PLAYBOOK_ISOLATED_DB"))) {
            throw new IllegalStateException("Requires an explicitly isolated empty test database");
        }
        try (Connection connection = connect(); var statement = connection.createStatement()) {
            String schema = Files.readString(Path.of(args[0])).replaceAll("(?m)--.*$", "");
            for (String sql : schema.split(";")) {
                if (!sql.isBlank()) statement.execute(sql);
            }
            statement.executeUpdate("INSERT INTO resource VALUES('resource-a',1),('resource-b',1)");
        }
        CountDownLatch start = new CountDownLatch(1);
        try (var workers = Executors.newFixedThreadPool(2)) {
            Future<String> first = workers.submit(() -> compete("actor-a", start));
            Future<String> second = workers.submit(() -> compete("actor-b", start));
            start.countDown();
            String one = first.get();
            String two = second.get();
            require((one == null) != (two == null), "Exactly one actor wins the last unit");
            String winner = one == null ? two : one;
            try (Connection connection = connect()) {
                var original = JdbcAllocation.allocate(connection, winner, "resource-a", "request-1");
                require(original.replay(), "Same request replays");
                require(JdbcAllocation.allocate(connection, winner, "resource-a", "request-2")
                        .allocationId().equals(original.allocationId()), "New key cannot allocate twice");
                try {
                    JdbcAllocation.allocate(connection, winner, "resource-b", "request-1");
                    throw new AssertionError("Changed payload must fail");
                } catch (IllegalArgumentException expected) {
                    require(connection.getAutoCommit(), "Connection restored after rollback");
                }
                try (var statement = connection.createStatement();
                     var row = statement.executeQuery("SELECT SUM(available) FROM resource")) {
                    row.next();
                    require(row.getLong(1) == 1, "Conflict rolled back the other resource");
                }
                try (var statement = connection.createStatement();
                     var row = statement.executeQuery("SELECT COUNT(*) FROM allocation")) {
                    row.next();
                    require(row.getLong(1) == 1, "Only one allocation committed");
                }
            }
        }
        System.out.println("PASS MySQL last-unit contention, replay, payload conflict and rollback");
    }

    private static String compete(String principal, CountDownLatch start) throws Exception {
        start.await();
        try (Connection connection = connect()) {
            JdbcAllocation.allocate(connection, principal, "resource-a", "request-1");
            return principal;
        } catch (IllegalStateException expected) {
            if (!"Capacity exhausted".equals(expected.getMessage())) throw expected;
            return null;
        }
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
