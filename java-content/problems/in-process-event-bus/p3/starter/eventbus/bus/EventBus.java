package eventbus.bus;

import java.util.List;
import java.util.Objects;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executor;
import java.util.function.Consumer;

/** Carries events from publishers to subscribers by event type; each subscriber gets its events in its own lane. */
public final class EventBus {
    private final Executor executor;
    private final List<Subscriber<?>> subscribers = new CopyOnWriteArrayList<>(); // in subscription order

    public EventBus(Executor executor) {
        this.executor = Objects.requireNonNull(executor, "executor");
    }

    /** Part 3: a bus that retries failed deliveries by the policy and keeps the ones it gives up on. */
    public EventBus(Executor executor, RetryPolicy retryPolicy) {
        throw new UnsupportedOperationException("Part 3: keep the executor and the retry policy");
    }

    /** Part 3: every delivery the retry policy gave up on, oldest first, as a snapshot. */
    public List<DeadLetter> deadLetters() {
        throw new UnsupportedOperationException(
                "Part 3: keep a thread-safe list of dead letters and return a copy of it");
    }

    /** Delivers every event of the given type, or a subtype, to the handler until the subscription is cancelled. */
    public <E> Subscription subscribe(String name, Class<E> type, Consumer<? super E> handler) {
        Subscriber<E> subscriber = new Subscriber<>(name, type, handler, new Lane(executor));
        subscribers.add(subscriber);
        return () -> {
            subscriber.deactivate();
            subscribers.remove(subscriber);
        };
    }

    /** Queues the event in the lane of every subscriber that wants it, and returns without waiting for them. */
    public void publish(Object event) {
        Objects.requireNonNull(event, "event");
        for (Subscriber<?> subscriber : subscribers) { // a snapshot: subscribing during a publish is safe
            if (subscriber.wants(event)) {
                subscriber.lane().submit(() -> deliver(subscriber, event));
            }
        }
    }

    /** Runs in the subscriber's lane. An event still queued when the subscriber cancelled is dropped. */
    private static void deliver(Subscriber<?> subscriber, Object event) {
        if (!subscriber.isActive()) {
            return;
        }
        try {
            subscriber.deliver(event);
        } catch (RuntimeException ignored) {
            // the lane moves on to the next event; part 3 keeps the failure
        }
    }
}
