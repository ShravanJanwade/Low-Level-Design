package shoppingcart.discount;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.cart.Cart;
import shoppingcart.checkout.Checkout;
import shoppingcart.model.Category;
import shoppingcart.model.Product;
import shoppingcart.spec.ProductSpec;

@DisplayName("Expiring")
class ExpiringTest {
    private static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    private static final Instant ENDS = Instant.parse("2026-12-01T00:00:00Z");
    private static final Discount TEN_PERCENT = new PercentOff("10% off", 10, 0, ProductSpec.any());
    private static final Discount BAKERY_DEAL = new BuyOneGetOne("Bakery deal", ProductSpec.inCategory(Category.BAKERY));

    private final Cart cart = new Cart();

    private static Clock at(String instant) {
        return Clock.fixed(Instant.parse(instant), ZoneOffset.UTC);
    }

    @Test
    @DisplayName("a coupon saves what it wraps until the moment it ends")
    void beforeTheEnd() {
        cart.add(CROISSANT, 4);
        Discount coupon = new Expiring(TEN_PERCENT, ENDS, at("2026-11-30T23:59:59Z"));

        assertEquals(List.of(new Saving("10% off", 130)), new Checkout(coupon).total(cart).savings());
    }

    @Test
    @DisplayName("from the moment it ends, a coupon saves nothing")
    void fromTheEnd() {
        cart.add(CROISSANT, 4);
        Discount coupon = new Expiring(TEN_PERCENT, ENDS, at("2026-12-01T00:00:00Z"));

        assertEquals(List.of(), new Checkout(coupon).total(cart).savings());
    }

    @Test
    @DisplayName("once a coupon ends, best-of falls back to the next best offer")
    void bestOfFallsBack() {
        cart.add(CROISSANT, 4);
        Discount before = new BestOf(List.of(new Expiring(BAKERY_DEAL, ENDS, at("2026-11-30T12:00:00Z")), TEN_PERCENT));
        Discount after = new BestOf(List.of(new Expiring(BAKERY_DEAL, ENDS, at("2026-12-01T12:00:00Z")), TEN_PERCENT));

        assertEquals(650, new Checkout(before).total(cart).savedCents());
        assertEquals(130, new Checkout(after).total(cart).savedCents());
    }

    @Test
    @DisplayName("an expiring coupon needs a discount, an end and a clock")
    void needsItsParts() {
        assertThrows(NullPointerException.class, () -> new Expiring(null, ENDS, Clock.systemUTC()));
        assertThrows(NullPointerException.class, () -> new Expiring(TEN_PERCENT, null, Clock.systemUTC()));
        assertThrows(NullPointerException.class, () -> new Expiring(TEN_PERCENT, ENDS, null));
    }
}
