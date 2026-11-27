package dailygrind.orders;

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.OptionalInt;

/** A customer's order: who it is for, what they ordered and how it reaches them. Immutable. */
public final class Order {
    private static final int TABLES = 20;
    private static final int MAX_NOTE_LENGTH = 80;

    private final String customer;
    private final List<LineItem> items;
    private final LocalTime pickupTime; // null means "as soon as possible"
    private final int table; // 0 means takeaway
    private final String note;

    private Order(Builder builder) {
        throw new UnsupportedOperationException(
                "Copy each value from the builder into a field; copy the item list with List.copyOf");
    }

    public static Builder builder(String customer) {
        return new Builder(customer);
    }

    public String customer() {
        return customer;
    }

    public List<LineItem> items() {
        return items;
    }

    public long totalCents() {
        return items.stream().mapToLong(LineItem::priceCents).sum();
    }

    public Optional<LocalTime> pickupTime() {
        return Optional.ofNullable(pickupTime);
    }

    public OptionalInt table() {
        return table == 0 ? OptionalInt.empty() : OptionalInt.of(table);
    }

    public String note() {
        return note;
    }

    /** Collects an order's details one call at a time; build() checks the whole order. */
    public static final class Builder {
        // Give the builder its own fields: the customer, a list of items, and the optional details.

        private Builder(String customer) {
            throw new UnsupportedOperationException(
                    "Reject a null or blank customer name, then keep it");
        }

        public Builder item(String name, long priceCents) {
            throw new UnsupportedOperationException("Add a LineItem to the list and return this");
        }

        public Builder pickupAt(LocalTime time) {
            throw new UnsupportedOperationException("Keep the pickup time and return this");
        }

        public Builder table(int number) {
            throw new UnsupportedOperationException(
                    "Reject a table outside 1 to " + TABLES + ", keep it, and return this");
        }

        public Builder note(String note) {
            throw new UnsupportedOperationException(
                    "Reject a note over " + MAX_NOTE_LENGTH + " characters, keep it, and return this");
        }

        public Order build() {
            throw new UnsupportedOperationException(
                    "Check the whole order, then return new Order(this)");
        }
    }
}
