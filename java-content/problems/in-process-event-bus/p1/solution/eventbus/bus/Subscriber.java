package eventbus.bus;

import java.util.Objects;
import java.util.function.Consumer;

/** One subscription: a name, the type of event it wants, and the handler that receives those events. */
final class Subscriber<E> {
    private final String name;
    private final Class<E> type;
    private final Consumer<? super E> handler;
    private volatile boolean active = true;

    Subscriber(String name, Class<E> type, Consumer<? super E> handler) {
        this.name = Objects.requireNonNull(name, "name");
        this.type = Objects.requireNonNull(type, "type");
        this.handler = Objects.requireNonNull(handler, "handler");
    }

    String name() {
        return name;
    }

    /** True for an event of the subscribed type or any subtype, while the subscription is active. */
    boolean wants(Object event) {
        return active && type.isInstance(event);
    }

    /** Hands the event to the handler. The cast is safe because wants checked the type. */
    void deliver(Object event) {
        handler.accept(type.cast(event));
    }

    void deactivate() {
        active = false;
    }
}
