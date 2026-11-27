package shoppingcart.discount;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.cart.Cart;
import shoppingcart.checkout.Checkout;
import shoppingcart.model.Category;
import shoppingcart.model.Product;
import shoppingcart.spec.ProductSpec;

@DisplayName("CheapestFree")
class CheapestFreeTest {
    private static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    private static final Product SOURDOUGH = new Product("BAK-SOU", "Sourdough loaf", Category.BAKERY, 650);
    private static final Product LATTE = new Product("DRK-LAT", "Oat latte", Category.DRINKS, 475);
    private static final Discount THREE_FOR_TWO = new CheapestFree("3 for 2", 3, ProductSpec.inCategory(Category.BAKERY));

    private final Cart cart = new Cart();

    @Test
    @DisplayName("the cheapest unit of a group is free, even when the group mixes products")
    void mixesProducts() {
        cart.add(SOURDOUGH, 2);
        cart.add(CROISSANT, 1);

        assertEquals(List.of(new Saving("3 for 2", 325)), new Checkout(THREE_FOR_TWO).total(cart).savings());
    }

    @Test
    @DisplayName("groups fill from the dearest units down, and a group that is not full pays in full")
    void dearestFirst() {
        cart.add(CROISSANT, 4);
        cart.add(SOURDOUGH, 3);
        cart.add(LATTE, 5);

        // Bakery units, dearest first: 650 650 650 | 325 325 325 | 325, so one loaf and one croissant are free.
        assertEquals(975, new Checkout(THREE_FOR_TWO).total(cart).savedCents());
    }

    @Test
    @DisplayName("a mix-and-match offer stacks with the other discounts unchanged")
    void stacks() {
        cart.add(SOURDOUGH, 2);
        cart.add(CROISSANT, 1);
        cart.add(LATTE, 3);
        Discount drinks = new PercentOff("Drinks deal", 20, 1000, ProductSpec.inCategory(Category.DRINKS));

        assertEquals(610, new Checkout(new AllOf(List.of(THREE_FOR_TWO, drinks))).total(cart).savedCents());
    }

    @Test
    @DisplayName("a group needs at least two units")
    void groupSize() {
        assertThrows(IllegalArgumentException.class, () -> new CheapestFree("free", 1, ProductSpec.any()));
    }
}
