package inmemorypubsub.exception;

/** Thrown for a topic that was never created. */
public final class TopicNotFoundException extends RuntimeException {
    public TopicNotFoundException(String topic) {
        super("No topic is named " + topic);
    }
}
