package dailygrind.notify;

import java.util.Objects;

/** Tells customers when their order is ready, through whichever Notifier it was given. */
public final class OrderService {
    private final Notifier notifier;

    public OrderService(Notifier notifier) {
        this.notifier = Objects.requireNonNull(notifier, "notifier");
    }

    public void orderReady(Customer customer, String drink) {
        notifier.send(customer, "Your " + drink + " is ready at the counter.");
    }
}
