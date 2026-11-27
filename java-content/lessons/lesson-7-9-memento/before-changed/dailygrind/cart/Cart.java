package dailygrind.cart;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's cart. Its getters and setters exist so that CartHistory can copy it. */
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

    public List<String> items() {
        return List.copyOf(items);
    }

    public String couponCode() {
        return couponCode;
    }

    public long tipCents() {
        return tipCents;
    }

    public void replaceItems(List<String> newItems) {
        items.clear();
        items.addAll(newItems);
    }

    public void setCouponCode(String code) {
        couponCode = code;
    }

    public void setTipCents(long cents) {
        tipCents = cents;
    }

    public String describe() {
        String text = couponCode.isEmpty() ? items.toString() : items + " with " + couponCode;
        return tipCents == 0 ? text : text + ", tip " + tipCents;
    }
}
