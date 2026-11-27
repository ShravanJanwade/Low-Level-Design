package dailygrind.cart;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's cart. It saves its own state as a Snapshot and restores it later. */
public final class Cart {
    private final List<String> items = new ArrayList<>();
    private String couponCode = "";

    public void add(String item) {
        items.add(Objects.requireNonNull(item, "item"));
    }

    public void applyCoupon(String code) {
        if (items.isEmpty()) {
            throw new IllegalStateException("add an item before a coupon");
        }
        couponCode = Objects.requireNonNull(code, "code");
    }

    public String describe() {
        return couponCode.isEmpty() ? items.toString() : items + " with " + couponCode;
    }

    public Snapshot save() {
        return new Snapshot(List.copyOf(items), couponCode);
    }

    public void restore(Snapshot snapshot) {
        Objects.requireNonNull(snapshot, "snapshot");
        items.clear();
        items.addAll(snapshot.items);
        couponCode = snapshot.couponCode;
    }

    /** A frozen copy of a cart's state. Its members are private, so only Cart can read them. */
    public static final class Snapshot {
        private final List<String> items;
        private final String couponCode;

        private Snapshot(List<String> items, String couponCode) {
            this.items = items;
            this.couponCode = couponCode;
        }
    }
}
