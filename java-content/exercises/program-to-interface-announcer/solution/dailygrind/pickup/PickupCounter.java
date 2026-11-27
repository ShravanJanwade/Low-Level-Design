package dailygrind.pickup;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Tells customers their drink is ready through any Announcer, and remembers what it called. */
public final class PickupCounter {
    private final Announcer announcer;
    private final List<String> history = new ArrayList<>();

    public PickupCounter(Announcer announcer) {
        this.announcer = Objects.requireNonNull(announcer, "announcer");
    }

    public void orderReady(String customer, String drink) {
        String message = customer + ", your " + drink + " is ready";
        announcer.announce(message);
        history.add(message);
    }

    public List<String> history() {
        return List.copyOf(history);
    }
}
