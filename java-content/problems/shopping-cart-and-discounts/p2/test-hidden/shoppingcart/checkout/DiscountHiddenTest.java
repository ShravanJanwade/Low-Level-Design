package shoppingcart.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.cart.Cart;
import shoppingcart.discount.BuyOneGetOne;
import shoppingcart.discount.Discount;
import shoppingcart.discount.PercentOff;
import shoppingcart.discount.Saving;
import shoppingcart.model.Category;
import shoppingcart.model.LineItem;
import shoppingcart.model.Product;
import shoppingcart.spec.ProductSpec;

@DisplayName("Coupon rules, part 2, hidden cases")
class DiscountHiddenTest {
    private static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    private static final Product SOURDOUGH = new Product("BAK-SOU", "Sourdough loaf", Category.BAKERY, 650);
    private static final Product LATTE = new Product("DRK-LAT", "Oat latte", Category.DRINKS, 475);

    private final Cart cart = new Cart();

    @Test
    @DisplayName("percent off counts only the matching items, for the threshold and for the saving")
    void onlyMatchingItems() {
        Discount drinks = new PercentOff("20% off drinks over $10.00", 20, 1000, ProductSpec.inCategory(Category.DRINKS));
        cart.add(SOURDOUGH, 3);
        cart.add(LATTE, 1);
        assertEquals(List.of(), new Checkout(drinks).total(cart).savings(), "one latte is under the drinks threshold");

        cart.changeQuantity(LATTE.sku(), 3);

        assertEquals(List.of(new Saving("20% off drinks over $10.00", 285)), new Checkout(drinks).total(cart).savings());
    }

    @Test
    @DisplayName("buy one get one pairs units of the same product only")
    void pairsWithinOneProduct() {
        cart.add(CROISSANT, 1);
        cart.add(SOURDOUGH, 1);

        Receipt receipt = new Checkout(new BuyOneGetOne("Bakery deal", ProductSpec.inCategory(Category.BAKERY))).total(cart);

        assertEquals(List.of(), receipt.savings());
    }

    @Test
    @DisplayName("an odd quantity leaves the last unit at full price")
    void oddQuantity() {
        cart.add(CROISSANT, 3);

        Receipt receipt = new Checkout(new BuyOneGetOne("Bakery deal", ProductSpec.any())).total(cart);

        assertEquals(325, receipt.savedCents());
        assertEquals(650, receipt.totalCents());
    }

    @Test
    @DisplayName("a saving that rounds to zero cents is left off the receipt")
    void roundsToZero() {
        cart.add(new Product("GUM", "Chewing gum", Category.PRODUCE, 49), 1);

        Receipt receipt = new Checkout(new PercentOff("1% off", 1, 0, ProductSpec.any())).total(cart);

        assertEquals(List.of(), receipt.savings());
        assertEquals(49, receipt.totalCents());
    }

    @Test
    @DisplayName("a percentage must be from 1 to 100, and a threshold cannot be negative")
    void badPercentOff() {
        assertThrows(IllegalArgumentException.class, () -> new PercentOff("free", 0, 0, ProductSpec.any()));
        assertThrows(IllegalArgumentException.class, () -> new PercentOff("too much", 101, 0, ProductSpec.any()));
        assertThrows(IllegalArgumentException.class, () -> new PercentOff("odd", 10, -1, ProductSpec.any()));
    }

    @Test
    @DisplayName("the receipt's lists cannot be changed from outside")
    void readOnlyReceipt() {
        cart.add(CROISSANT, 2);
        Receipt receipt = new Checkout(new BuyOneGetOne("Bakery deal", ProductSpec.any())).total(cart);

        assertThrows(UnsupportedOperationException.class, () -> receipt.items().clear());
        assertThrows(UnsupportedOperationException.class, () -> receipt.savings().clear());
    }

    @Test
    @DisplayName("an empty cart checks out at zero")
    void emptyCart() {
        Receipt receipt = new Checkout(new PercentOff("10% off", 10, 0, ProductSpec.any())).total(cart);

        assertEquals(0, receipt.totalCents());
        assertEquals(List.of(), receipt.savings());
    }

    @Test
    @DisplayName("a discount that claims more than the subtotal is refused")
    void tooGenerous() {
        cart.add(CROISSANT, 1);
        Discount broken = items -> List.of(new Saving("broken", 10_000));

        assertThrows(IllegalStateException.class, () -> new Checkout(broken).total(cart));
    }

    @Test
    @DisplayName("checking out leaves the cart as it was")
    void cartUnchanged() {
        cart.add(CROISSANT, 2);

        new Checkout(new BuyOneGetOne("Bakery deal", ProductSpec.any())).total(cart);

        assertEquals(List.of(new LineItem(CROISSANT, 2)), cart.items());
    }
}
