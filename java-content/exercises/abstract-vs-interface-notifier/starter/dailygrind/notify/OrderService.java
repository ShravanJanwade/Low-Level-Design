package dailygrind.notify;

import java.util.Objects;

/** Tells customers when their order is ready. Today it can only send email. */
public final class OrderService {
    private final EmailNotifier notifier;

    public OrderService(EmailNotifier notifier) {
        this.notifier = Objects.requireNonNull(notifier, "notifier");
    }

    public void orderReady(Customer customer, String drink) {
        notifier.send(customer, "Your " + drink + " is ready at the counter.");
    }
}
