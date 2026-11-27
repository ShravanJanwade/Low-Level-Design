package dailygrind.members;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.BiConsumer;
import java.util.function.Consumer;

/** Delivers each event to every handler subscribed to its type, in the order they subscribed. */
public final class EventBus {
    private final Map<Class<?>, List<Consumer<DomainEvent>>> handlers = new HashMap<>();
    private final BiConsumer<DomainEvent, RuntimeException> onFailure;

    /** onFailure decides what happens when a handler throws: log it, count it, alert someone. */
    public EventBus(BiConsumer<DomainEvent, RuntimeException> onFailure) {
        this.onFailure = Objects.requireNonNull(onFailure, "onFailure");
    }

    /** Calls handler for every published event of exactly this type. */
    public <E extends DomainEvent> void subscribe(Class<E> type, Consumer<? super E> handler) {
        Objects.requireNonNull(type, "type");
        Objects.requireNonNull(handler, "handler");
        handlers.computeIfAbsent(type, key -> new ArrayList<>())
                .add(event -> handler.accept(type.cast(event)));
    }

    /** Runs every handler for the event's type now, on this thread. One failure skips no one. */
    public void publish(DomainEvent event) {
        Objects.requireNonNull(event, "event");
        List<Consumer<DomainEvent>> forType = handlers.getOrDefault(event.getClass(), List.of());
        for (Consumer<DomainEvent> handler : List.copyOf(forType)) {
            try {
                handler.accept(event);
            } catch (RuntimeException e) {
                onFailure.accept(event, e);
            }
        }
    }
}
