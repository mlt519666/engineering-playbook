import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.UUID;

/**
 * JDBC mechanism example. Caller supplies an authenticated principal, verifies
 * resource access, and owns a dedicated idle connection. No HTTP/limits here.
 * All allocation writers must take the same resource lock.
 */
public final class JdbcAllocation {
    public record Result(String allocationId, boolean replay) {}

    public static Result allocate(
            Connection connection, String principal, String resource, String key)
            throws SQLException {
        validate(principal);
        validate(resource);
        validate(key);
        if (!connection.getAutoCommit()) {
            throw new IllegalArgumentException("An idle dedicated connection is required");
        }
        byte[] hash = digest(resource);
        connection.setAutoCommit(false);
        try {
            long remaining;
            try (PreparedStatement statement = connection.prepareStatement(
                    "SELECT available FROM resource WHERE resource_id=? FOR UPDATE")) {
                statement.setString(1, resource);
                try (ResultSet row = statement.executeQuery()) {
                    if (!row.next()) throw new IllegalArgumentException("Resource missing");
                    remaining = row.getLong(1);
                }
            }
            try (PreparedStatement statement = connection.prepareStatement(
                    "SELECT allocation_id,payload_hash FROM operation_request "
                    + "WHERE principal_id=? AND request_key=?")) {
                statement.setString(1, principal);
                statement.setString(2, key);
                try (ResultSet row = statement.executeQuery()) {
                    if (row.next()) {
                        if (!MessageDigest.isEqual(hash, row.getBytes(2))) {
                            throw new IllegalArgumentException("Request key payload conflict");
                        }
                        Result result = new Result(row.getString(1), true);
                        connection.commit();
                        return result;
                    }
                }
            }
            String allocationId = null;
            try (PreparedStatement statement = connection.prepareStatement(
                    "SELECT allocation_id FROM allocation "
                    + "WHERE resource_id=? AND principal_id=?")) {
                statement.setString(1, resource);
                statement.setString(2, principal);
                try (ResultSet row = statement.executeQuery()) {
                    if (row.next()) allocationId = row.getString(1);
                }
            }
            boolean replay = allocationId != null;
            if (!replay) {
                if (remaining == 0) throw new IllegalStateException("Capacity exhausted");
                allocationId = UUID.randomUUID().toString();
                try (PreparedStatement statement = connection.prepareStatement(
                        "UPDATE resource SET available=available-1 "
                        + "WHERE resource_id=? AND available>0")) {
                    statement.setString(1, resource);
                    if (statement.executeUpdate() != 1) {
                        throw new IllegalStateException("Capacity changed");
                    }
                }
                try (PreparedStatement statement = connection.prepareStatement(
                        "INSERT INTO allocation(allocation_id,resource_id,principal_id) "
                        + "VALUES(?,?,?)")) {
                    statement.setString(1, allocationId);
                    statement.setString(2, resource);
                    statement.setString(3, principal);
                    statement.executeUpdate();
                }
            }
            try (PreparedStatement statement = connection.prepareStatement(
                    "INSERT INTO operation_request"
                    + "(principal_id,request_key,payload_hash,allocation_id) VALUES(?,?,?,?)")) {
                statement.setString(1, principal);
                statement.setString(2, key);
                statement.setBytes(3, hash);
                statement.setString(4, allocationId);
                statement.executeUpdate();
            }
            connection.commit();
            return new Result(allocationId, replay);
        } catch (SQLException | RuntimeException error) {
            try { connection.rollback(); }
            catch (SQLException rollbackError) { error.addSuppressed(rollbackError); }
            throw error;
        } finally {
            connection.setAutoCommit(true);
        }
    }

    private static void validate(String value) {
        if (value == null || !value.matches("[A-Za-z0-9_-]{1,64}")) {
            throw new IllegalArgumentException("Invalid trusted identifier");
        }
    }

    private static byte[] digest(String resource) {
        try {
            return MessageDigest.getInstance("SHA-256")
                    .digest(resource.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }
}
