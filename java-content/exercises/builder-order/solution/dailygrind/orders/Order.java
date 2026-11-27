package dailygrind.orders;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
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
        this.customer = builder.customer;
        this.items = List.copyOf(builder.items);
        this.pickupTime = builder.pickupTime;
        this.table = builder.table;
        this.note = builder.note;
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
        private final String customer;
        private final List<LineItem> items = new ArrayList<>();
        private LocalTime pickupTime;
        private int table;
        private String note = "";

        private Builder(String customer) {
            Objects.requireNonNull(customer, "customer");
            if (customer.isBlank()) {
                throw new IllegalArgumentException("an order needs a customer name");
            }
            this.customer = customer;
        }

        public Builder item(String name, long priceCents) {
            items.add(new LineItem(name, priceCents));
            return this;
        }

        public Builder pickupAt(LocalTime time) {
            this.pickupTime = Objects.requireNonNull(time, "time");
            return this;
        }

        public Builder table(int number) {
            if (number < 1 || number > TABLES) {
                throw new IllegalArgumentException("tables are numbered 1 to " + TABLES);
            }
            this.table = number;
            return this;
        }

        public Builder note(String note) {
            Objects.requireNonNull(note, "note");
            if (note.length() > MAX_NOTE_LENGTH) {
                throw new IllegalArgumentException("a note fits " + MAX_NOTE_LENGTH + " characters");
            }
            this.note = note;
            return this;
        }

        public Order build() {
            if (items.isEmpty()) {
                throw new IllegalStateException("an order needs at least one item");
            }
            if (table != 0 && pickupTime != null) {
                throw new IllegalStateException("an order for a table has no pickup time");
            }
            return new Order(this);
        }
    }
}
