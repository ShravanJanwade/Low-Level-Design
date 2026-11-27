package shoppingcart.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.cart.Cart;
import shoppingcart.discount.BuyOneGetOne;
import shoppingcart.discount.Discount;
import shoppingcart.discount.PercentOff;
import shoppingcart.discount.Saving;
import shoppingcart.model.Category;
import shoppingcart.model.Product;
import shoppingcart.spec.ProductSpec;

@DisplayName("Coupon rules, part 2")
class DiscountTest {
    private static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    private static final Product SOURDOUGH = new Product("BAK-SOU", "Sourdough loaf", Category.BAKERY, 650);
    private static final Product LATTE = new Product("DRK-LAT", "Oat latte", Category.DRINKS, 475);
    private static final Product MILK = new Product("DAI-MLK", "Whole milk", Category.DAIRY, 210);

    private Cart cart;

    @BeforeEach
    void setUp() {
        cart = new Cart();
    }

    @Test
    @DisplayName("with no offer running, the total is the subtotal")
    void noOffer() {
        cart.add(CROISSANT, 2);

        Receipt receipt = new Checkout(Discount.NONE).total(cart);

        assertEquals(650, receipt.subtotalCents());
        assertEquals(List.of(), receipt.savings());
        assertEquals(650, receipt.totalCents());
    }

    @Test
    @DisplayName("percent off applies once the matching items reach the threshold")
    void percentOffAtThreshold() {
        cart.add(CROISSANT, 3);
        cart.add(SOURDOUGH, 1);
        cart.add(LATTE, 3);
        cart.add(MILK, 2);

        Receipt receipt = new Checkout(new PercentOff("10% off", 10, 2500, ProductSpec.any())).total(cart);

        assertEquals(3470, receipt.subtotalCents());
        assertEquals(List.of(new Saving("10% off", 347)), receipt.savings());
        assertEquals(3123, receipt.totalCents());
    }

    @Test
    @DisplayName("percent off does nothing below the threshold")
    void percentOffBelowThreshold() {
        cart.add(CROISSANT, 3);

        Receipt receipt = new Checkout(new PercentOff("10% off", 10, 2500, ProductSpec.any())).total(cart);

        assertEquals(List.of(), receipt.savings());
        assertEquals(975, receipt.totalCents());
    }

    @Test
    @DisplayName("buy one get one makes every second unit of a matching product free")
    void buyOneGetOne() {
        cart.add(CROISSANT, 4);
        cart.add(MILK, 2);

        Receipt receipt = new Checkout(new BuyOneGetOne("Bakery deal", ProductSpec.inCategory(Category.BAKERY))).total(cart);

        assertEquals(List.of(new Saving("Bakery deal", 650)), receipt.savings());
        assertEquals(1720 - 650, receipt.totalCents());
    }

    @Test
    @DisplayName("a percentage saving is rounded to the nearest cent, half up")
    void roundingHalfUp() {
        Product halfway = new Product("HALF", "Jam jar", Category.PRODUCE, 1995);
        Product below = new Product("LOW", "Honey jar", Category.PRODUCE, 1994);
        Discount tenPercent = new PercentOff("10% off", 10, 0, ProductSpec.any());

        Cart first = new Cart();
        first.add(halfway, 1);
        Cart second = new Cart();
        second.add(below, 1);

        assertEquals(200, new Checkout(tenPercent).total(first).savedCents());
        assertEquals(199, new Checkout(tenPercent).total(second).savedCents());
    }

    @Test
    @DisplayName("product rules combine with and, or and not")
    void specsCombine() {
        ProductSpec bakeryButNotSourdough = ProductSpec.inCategory(Category.BAKERY).and(ProductSpec.sku("BAK-SOU").not());
        ProductSpec drinksOrDairy = ProductSpec.inCategory(Category.DRINKS).or(ProductSpec.inCategory(Category.DAIRY));

        assertTrue(bakeryButNotSourdough.isSatisfiedBy(CROISSANT));
        assertFalse(bakeryButNotSourdough.isSatisfiedBy(SOURDOUGH));
        assertTrue(drinksOrDairy.isSatisfiedBy(MILK));
        assertFalse(drinksOrDairy.isSatisfiedBy(CROISSANT));
        assertTrue(ProductSpec.any().isSatisfiedBy(SOURDOUGH));
    }
}
