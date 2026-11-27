package dailygrind.catering;

import java.util.Objects;

/** One cup: a shared DrinkType plus the one thing that is this cup's own, its customer. */
public final class Cup {
    private final DrinkType type;
    private final String customer;

    public Cup(DrinkType type, String customer) {
        this.type = Objects.requireNonNull(type, "type");
        this.customer = Objects.requireNonNull(customer, "customer");
    }

    public String label() {
        return type.label(customer);
    }

    public long priceCents() {
        return type.priceCents();
    }

    public DrinkType type() {
        return type;
    }
}
