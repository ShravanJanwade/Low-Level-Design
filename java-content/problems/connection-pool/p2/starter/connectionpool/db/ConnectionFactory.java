package connectionpool.db;

/** Opens new connections to the database. Each call may be slow, like a real network handshake. */
public interface ConnectionFactory {
    Connection connect();
}
