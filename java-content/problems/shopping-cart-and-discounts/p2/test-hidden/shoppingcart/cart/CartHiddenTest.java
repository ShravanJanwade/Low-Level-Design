package shoppingcart.cart;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.model.Category;
import shoppingcart.model.LineItem;
import shoppingcart.model.Product;

@DisplayName("Cart, part 1, hidden cases")
class CartHiddenTest {
    private static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    private static final Product LATTE = new Product("DRK-LAT", "Oat latte", Category.DRINKS, 475);

    private final Cart cart = new Cart();

    @Test
    @DisplayName("a quantity below 1 is refused")
    void quantityBelowOne() {
        assertThrows(IllegalArgumentException.class, () -> cart.add(CROISSANT, 0));
        assertThrows(IllegalArgumentException.class, () -> cart.add(CROISSANT, -2));
        assertThrows(IllegalArgumentException.class, () -> new LineItem(CROISSANT, 0));
    }

    @Test
    @DisplayName("a negative quantity change is refused")
    void negativeChange() {
        cart.add(CROISSANT, 2);

        assertThrows(IllegalArgumentException.class, () -> cart.changeQuantity(CROISSANT.sku(), -1));
        assertEquals(2, cart.itemCount());
    }

    @Test
    @DisplayName("changing or removing a product that is not in the cart is refused")
    void notInCart() {
        assertThrows(IllegalArgumentException.class, () -> cart.changeQuantity("NOPE", 1));
        assertThrows(IllegalArgumentException.class, () -> cart.remove("NOPE"));
    }

    @Test
    @DisplayName("a different product with the same SKU is refused")
    void skuClash() {
        cart.add(CROISSANT, 1);
        Product impostor = new Product("BAK-CRO", "Almond croissant", Category.BAKERY, 395);

        assertThrows(IllegalArgumentException.class, () -> cart.add(impostor, 1));
        assertEquals(List.of(new LineItem(CROISSANT, 1)), cart.items());
    }

    @Test
    @DisplayName("nobody can change the cart's items from outside")
    void readOnlyItems() {
        cart.add(CROISSANT, 1);

        assertThrows(UnsupportedOperationException.class, () -> cart.items().clear());
        assertEquals(1, cart.items().size());
    }

    @Test
    @DisplayName("a total too large for a long throws instead of wrapping around")
    void overflow() {
        Product gold = new Product("GOLD", "Gold bar", Category.PRODUCE, Long.MAX_VALUE / 2);

        assertThrows(ArithmeticException.class, () -> new LineItem(gold, 3).totalCents());
        cart.add(gold, 1);
        cart.add(new Product("GOLD-2", "Another gold bar", Category.PRODUCE, Long.MAX_VALUE / 2), 1);
        cart.add(CROISSANT, 1000);
        assertThrows(ArithmeticException.class, cart::subtotalCents);
    }

    @Test
    @DisplayName("the item count adds up every unit")
    void itemCount() {
        cart.add(CROISSANT, 2);
        cart.add(LATTE, 3);

        assertEquals(5, cart.itemCount());
    }

    @Test
    @DisplayName("a removed line no longer counts toward the subtotal")
    void removeLine() {
        cart.add(CROISSANT, 2);
        cart.add(LATTE, 1);

        cart.remove(CROISSANT.sku());

        assertEquals(475, cart.subtotalCents());
        assertEquals(1, cart.itemCount());
    }

    @Test
    @DisplayName("a changed quantity replaces the old one")
    void changeReplaces() {
        cart.add(LATTE, 1);

        cart.changeQuantity(LATTE.sku(), 4);

        assertEquals(1900, cart.subtotalCents());
    }

    @Test
    @DisplayName("a free product adds nothing to the subtotal")
    void freeProduct() {
        cart.add(new Product("FREE-BAG", "Paper bag", Category.PRODUCE, 0), 2);
        cart.add(CROISSANT, 1);

        assertEquals(325, cart.subtotalCents());
        assertEquals(3, cart.itemCount());
    }
}
