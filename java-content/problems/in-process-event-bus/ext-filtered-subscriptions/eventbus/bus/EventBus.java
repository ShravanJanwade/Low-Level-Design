package eventbus.bus;

import java.util.List;
import java.util.Objects;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executor;
import java.util.function.Consumer;
import java.util.function.Predicate;

/** Carries events by type from publishers to subscribers, each in its own lane, retrying and keeping failed deliveries. */
public final class EventBus {
    private final Executor executor;
    private final RetryPolicy retryPolicy;
    private final List<Subscriber<?>> subscribers = new CopyOnWriteArrayList<>(); // in subscription order
    private final List<DeadLetter> deadLetters = new CopyOnWriteArrayList<>(); // added from any lane's thread

    public EventBus(Executor executor, RetryPolicy retryPolicy) {
        this.executor = Objects.requireNonNull(executor, "executor");
        this.retryPolicy = Objects.requireNonNull(retryPolicy, "retryPolicy");
    }

    /** Delivers every event of the given type, or a subtype, to the handler until the subscription is cancelled. */
    public <E> Subscription subscribe(String name, Class<E> type, Consumer<? super E> handler) {
        return subscribe(name, type, event -> true, handler);
    }

    /** Like subscribe, but only events that pass the filter are queued for the handler at all. */
    public <E> Subscription subscribe(
            String name, Class<E> type, Predicate<? super E> filter, Consumer<? super E> handler) {
        Subscriber<E> subscriber = new Subscriber<>(name, type, filter, handler, new Lane(executor));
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

    /** Every delivery the retry policy gave up on, oldest first, as a snapshot. */
    public List<DeadLetter> deadLetters() {
        return List.copyOf(deadLetters);
    }

    /** Runs in the subscriber's lane, so retries finish before the subscriber's next event starts. */
    private void deliver(Subscriber<?> subscriber, Object event) {
        for (int attempt = 1; subscriber.isActive(); attempt++) {
            try {
                subscriber.deliver(event);
                return;
            } catch (RuntimeException failure) {
                if (!retryPolicy.shouldRetry(attempt, failure)) {
                    deadLetters.add(new DeadLetter(event, subscriber.name(), attempt, failure));
                    return;
                }
            }
        }
    }
}
