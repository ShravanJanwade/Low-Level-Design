package dailygrind.orders;

import java.util.Objects;

/** The screen over the pickup counter. It depends on the one role it uses. */
public class PickupScreen {
    private final PickupQueue queue;

    public PickupScreen(PickupQueue queue) {
        this.queue = Objects.requireNonNull(queue, "queue");
    }

    public String render() {
        return "Waiting: " + String.join(", ", queue.waiting());
    }
}
