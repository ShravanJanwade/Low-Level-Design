package eventbus.bus;

import java.util.List;
import java.util.Objects;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.Executor;
import java.util.function.Consumer;

/** Carries events from publishers to subscribers by event type, so neither side knows the other. */
public final class EventBus {
    private final List<Subscriber<?>> subscribers = new CopyOnWriteArrayList<>(); // in subscription order

    /** Part 2: a bus that delivers on the given executor, each subscriber in its own lane. */
    public EventBus(Executor executor) {
        throw new UnsupportedOperationException(
                "Part 2: keep the executor; give each subscriber a lane that runs its deliveries one at a time");
    }

    /** Delivers every event of the given type, or a subtype, to the handler until the subscription is cancelled. */
    public <E> Subscription subscribe(String name, Class<E> type, Consumer<? super E> handler) {
        Subscriber<E> subscriber = new Subscriber<>(name, type, handler);
        subscribers.add(subscriber);
        return () -> {
            subscriber.deactivate();
            subscribers.remove(subscriber);
        };
    }

    /** Hands the event to every subscriber that wants it, in the order they subscribed, on this thread. */
    public void publish(Object event) {
        Objects.requireNonNull(event, "event");
        for (Subscriber<?> subscriber : subscribers) { // a snapshot: subscribing during a publish is safe
            if (subscriber.wants(event)) {
                deliverQuietly(subscriber, event);
            }
        }
    }

    /** One failing handler must not stop the others. Part 1 drops the failure; part 3 keeps it. */
    private static void deliverQuietly(Subscriber<?> subscriber, Object event) {
        try {
            subscriber.deliver(event);
        } catch (RuntimeException ignored) {
            // the next subscriber still gets the event
        }
    }
}
