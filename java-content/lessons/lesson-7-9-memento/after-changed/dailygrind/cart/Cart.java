package dailygrind.cart;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's cart. It saves its own state as a Snapshot and restores it later. */
public final class Cart {
    private final List<String> items = new ArrayList<>();
    private String couponCode = "";
    private long tipCents;

    public void add(String item) {
        items.add(Objects.requireNonNull(item, "item"));
    }

    public void applyCoupon(String code) {
        if (items.isEmpty()) {
            throw new IllegalStateException("add an item before a coupon");
        }
        couponCode = Objects.requireNonNull(code, "code");
    }

    public void addTip(long cents) {
        if (cents < 0) {
            throw new IllegalArgumentException("a tip cannot be negative");
        }
        tipCents = cents;
    }

    public String describe() {
        String text = couponCode.isEmpty() ? items.toString() : items + " with " + couponCode;
        return tipCents == 0 ? text : text + ", tip " + tipCents;
    }

    public Snapshot save() {
        return new Snapshot(List.copyOf(items), couponCode, tipCents);
    }

    public void restore(Snapshot snapshot) {
        Objects.requireNonNull(snapshot, "snapshot");
        items.clear();
        items.addAll(snapshot.items);
        couponCode = snapshot.couponCode;
        tipCents = snapshot.tipCents;
    }

    /** A frozen copy of a cart's state. Its members are private, so only Cart can read them. */
    public static final class Snapshot {
        private final List<String> items;
        private final String couponCode;
        private final long tipCents;

        private Snapshot(List<String> items, String couponCode, long tipCents) {
            this.items = items;
            this.couponCode = couponCode;
            this.tipCents = tipCents;
        }
    }
}
