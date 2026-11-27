package dailygrind.giftcards;

import java.util.Objects;

/** An order: known by its number, and paid at most once. */
public final class Order {
    private final String number;
    private final Money total;
    private boolean paid;

    public Order(String number, Money total) {
        this.number = Objects.requireNonNull(number, "number");
        this.total = Objects.requireNonNull(total, "total");
    }

    public String number() {
        return number;
    }

    public Money total() {
        return total;
    }

    public boolean isPaid() {
        return paid;
    }

    public void markPaid() {
        if (paid) {
            throw new IllegalStateException("Order " + number + " is already paid");
        }
        paid = true;
    }
}
