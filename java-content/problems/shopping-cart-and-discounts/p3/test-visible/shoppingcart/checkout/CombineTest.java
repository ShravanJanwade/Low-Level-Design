package shoppingcart.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import shoppingcart.cart.Cart;
import shoppingcart.discount.AllOf;
import shoppingcart.discount.BestOf;
import shoppingcart.discount.BuyOneGetOne;
import shoppingcart.discount.Discount;
import shoppingcart.discount.PercentOff;
import shoppingcart.discount.Saving;
import shoppingcart.model.Category;
import shoppingcart.model.Product;
import shoppingcart.spec.ProductSpec;

@DisplayName("Stacking and best discount, part 3")
class CombineTest {
    private static final Product CROISSANT = new Product("BAK-CRO", "Croissant", Category.BAKERY, 325);
    private static final Product SOURDOUGH = new Product("BAK-SOU", "Sourdough loaf", Category.BAKERY, 650);
    private static final Product LATTE = new Product("DRK-LAT", "Oat latte", Category.DRINKS, 475);
    private static final Product MILK = new Product("DAI-MLK", "Whole milk", Category.DAIRY, 210);

    private static final Discount TEN_PERCENT = new PercentOff("10% off", 10, 2500, ProductSpec.any());
    private static final Discount BAKERY_DEAL = new BuyOneGetOne("Bakery deal",
            ProductSpec.inCategory(Category.BAKERY).and(ProductSpec.sku("BAK-SOU").not()));
    private static final Discount DRINKS_DEAL = new PercentOff("Drinks deal", 20, 1000, ProductSpec.inCategory(Category.DRINKS));

    private Cart cart;

    @BeforeEach
    void setUp() {
        cart = new Cart();
        cart.add(CROISSANT, 3);
        cart.add(SOURDOUGH, 1);
        cart.add(LATTE, 3);
        cart.add(MILK, 2);
    }

    @Test
    @DisplayName("stacking adds up the savings of every discount that applies")
    void stacking() {
        Receipt receipt = new Checkout(new AllOf(List.of(TEN_PERCENT, BAKERY_DEAL, DRINKS_DEAL))).total(cart);

        assertEquals(List.of(new Saving("10% off", 347), new Saving("Bakery deal", 325), new Saving("Drinks deal", 285)),
                receipt.savings());
        assertEquals(2513, receipt.totalCents());
    }

    @Test
    @DisplayName("best-of keeps only the discount that saves the most")
    void bestOf() {
        Receipt receipt = new Checkout(new BestOf(List.of(TEN_PERCENT, BAKERY_DEAL, DRINKS_DEAL))).total(cart);

        assertEquals(List.of(new Saving("10% off", 347)), receipt.savings());
        assertEquals(3123, receipt.totalCents());
    }

    @Test
    @DisplayName("stacked savings never take the total below zero")
    void neverBelowZero() {
        Cart small = new Cart();
        small.add(CROISSANT, 2);
        Discount stack = new AllOf(List.of(
                new PercentOff("60% off", 60, 0, ProductSpec.any()),
                new PercentOff("50% off", 50, 0, ProductSpec.any())));

        Receipt receipt = new Checkout(stack).total(small);

        assertEquals(650, receipt.savedCents());
        assertEquals(0, receipt.totalCents());
    }

    @Test
    @DisplayName("composites nest: the best of a stack and a single offer")
    void nesting() {
        Discount shopRule = new BestOf(List.of(new AllOf(List.of(BAKERY_DEAL, DRINKS_DEAL)), TEN_PERCENT));

        Receipt receipt = new Checkout(shopRule).total(cart);

        assertEquals(List.of(new Saving("Bakery deal", 325), new Saving("Drinks deal", 285)), receipt.savings());
        assertEquals(2860, receipt.totalCents());
    }

    @Test
    @DisplayName("a discount that does not apply is left off a stacked receipt")
    void skipsWhatDoesNotApply() {
        Cart croissants = new Cart();
        croissants.add(CROISSANT, 3);

        Receipt receipt = new Checkout(new AllOf(List.of(TEN_PERCENT, BAKERY_DEAL))).total(croissants);

        assertEquals(List.of(new Saving("Bakery deal", 325)), receipt.savings());
    }

    @Test
    @DisplayName("a stack of one discount saves what that discount saves")
    void stackOfOne() {
        Receipt alone = new Checkout(BAKERY_DEAL).total(cart);
        Receipt stacked = new Checkout(new AllOf(List.of(BAKERY_DEAL))).total(cart);

        assertEquals(alone.savings(), stacked.savings());
    }
}
