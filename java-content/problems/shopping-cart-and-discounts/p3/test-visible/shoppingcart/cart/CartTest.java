package shoppingcart.cart;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.model.Category;
import shoppingcart.model.LineItem;
import shoppingcart.model.Product;

@DisplayName("Cart, part 1")
class CartTest {
    private static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    private static final Product LATTE = new Product("DRK-LAT", "Oat latte", Category.DRINKS, 475);
    private static final Product MILK = new Product("DAI-MLK", "Whole milk", Category.DAIRY, 210);

    private final Cart cart = new Cart();

    @Test
    @DisplayName("an empty cart has no items and a subtotal of zero")
    void emptyCart() {
        assertTrue(cart.items().isEmpty());
        assertEquals(0, cart.itemCount());
        assertEquals(0, cart.subtotalCents());
    }

    @Test
    @DisplayName("a line's total is the price times the quantity")
    void lineTotal() {
        assertEquals(975, new LineItem(CROISSANT, 3).totalCents());
    }

    @Test
    @DisplayName("the subtotal adds up every line")
    void subtotal() {
        cart.add(CROISSANT, 2);
        cart.add(LATTE, 1);

        assertEquals(1125, cart.subtotalCents());
    }

    @Test
    @DisplayName("adding the same product again adds to its quantity")
    void sameProductMerges() {
        cart.add(CROISSANT, 2);
        cart.add(CROISSANT, 1);

        assertEquals(List.of(new LineItem(CROISSANT, 3)), cart.items());
    }

    @Test
    @DisplayName("changing a quantity to zero removes the line")
    void zeroRemoves() {
        cart.add(CROISSANT, 2);
        cart.add(LATTE, 1);

        cart.changeQuantity(CROISSANT.sku(), 0);

        assertEquals(List.of(new LineItem(LATTE, 1)), cart.items());
    }

    @Test
    @DisplayName("items come back in the order their products were first added")
    void insertionOrder() {
        cart.add(MILK, 1);
        cart.add(CROISSANT, 1);
        cart.add(LATTE, 2);
        cart.add(MILK, 1);

        assertEquals(List.of("DAI-MLK", "BAK-CRO", "DRK-LAT"), cart.items().stream().map(item -> item.product().sku()).toList());
    }
}
