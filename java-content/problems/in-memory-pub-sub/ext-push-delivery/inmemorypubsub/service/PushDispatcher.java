package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Turns polling into callbacks: it polls one consumer and hands each message to every registered
 * listener. Listeners run after poll returns, outside every broker lock, so a slow listener never
 * holds up producers or other groups.
 */
public final class PushDispatcher {
    private static final int BATCH = 100;

    private final Consumer consumer;
    private final List<MessageListener> listeners = new CopyOnWriteArrayList<>();

    public PushDispatcher(Consumer consumer) {
        this.consumer = Objects.requireNonNull(consumer, "consumer");
    }

    public void register(MessageListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    public void unregister(MessageListener listener) {
        listeners.remove(listener);
    }

    /** Delivers every message available now, in order, to every listener, and returns how many there were. */
    public int deliverAvailable() {
        int delivered = 0;
        for (List<Message> batch = consumer.poll(BATCH); !batch.isEmpty(); batch = consumer.poll(BATCH)) {
            for (Message message : batch) {
                listeners.forEach(listener -> listener.onMessage(message));
            }
            delivered += batch.size();
        }
        return delivered;
    }
}
