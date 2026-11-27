package dailygrind.cart;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's cart. Its getters and setters exist so that CartHistory can copy it. */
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

    public List<String> items() {
        return List.copyOf(items);
    }

    public String couponCode() {
        return couponCode;
    }

    public void replaceItems(List<String> newItems) {
        items.clear();
        items.addAll(newItems);
    }

    public void setCouponCode(String code) {
        couponCode = code;
    }

    public String describe() {
        return couponCode.isEmpty() ? items.toString() : items + " with " + couponCode;
    }
}
