package eventbus.bus;

import java.util.function.Consumer;

/** Carries events from publishers to subscribers by event type, so neither side knows the other. */
public final class EventBus {

    /** Delivers every event of the given type, or a subtype, to the handler until the subscription is cancelled. */
    public <E> Subscription subscribe(String name, Class<E> type, Consumer<? super E> handler) {
        throw new UnsupportedOperationException(
                "Part 1: remember the name, the type and the handler, and return a Subscription that cancels it");
    }

    /** Hands the event to every subscriber that wants it, in the order they subscribed, on this thread. */
    public void publish(Object event) {
        throw new UnsupportedOperationException(
                "Part 1: deliver the event to each active subscriber whose type it is an instance of");
    }
}
