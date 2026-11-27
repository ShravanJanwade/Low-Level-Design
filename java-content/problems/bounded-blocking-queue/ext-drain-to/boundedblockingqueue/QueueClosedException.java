package boundedblockingqueue;

/** Thrown when a producer uses a closed queue, or a consumer finds it closed and empty. */
public final class QueueClosedException extends IllegalStateException {
    public QueueClosedException(String message) {
        super(message);
    }
}
