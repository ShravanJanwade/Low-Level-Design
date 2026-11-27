package dailygrind.checkout;

import java.util.Objects;

/** The self-service kiosk. Today it runs every checkout step itself. */
public final class Kiosk {
    private final Inventory inventory;
    private final PaymentGateway payments;
    private final Notifier notifier;

    public Kiosk(Inventory inventory, PaymentGateway payments, Notifier notifier) {
        this.inventory = Objects.requireNonNull(inventory, "inventory");
        this.payments = Objects.requireNonNull(payments, "payments");
        this.notifier = Objects.requireNonNull(notifier, "notifier");
    }

    public String order(String customer, String item, long priceCents, String card) {
        if (!inventory.isAvailable(item)) {
            return "Sorry, " + item + " is sold out";
        }
        inventory.reserve(item);
        try {
            String paymentId = payments.charge(card, priceCents);
            notifier.send(customer, "your " + item + " is being made");
            return "Paid " + paymentId;
        } catch (PaymentDeclinedException e) {
            return "Card declined"; // the reserved item never goes back on the shelf
        }
    }
}
