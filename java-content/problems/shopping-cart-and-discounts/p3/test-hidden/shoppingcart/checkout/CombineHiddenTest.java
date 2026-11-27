package shoppingcart.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.Arrays;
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

@DisplayName("Stacking and best discount, part 3, hidden cases")
class CombineHiddenTest {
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
    @DisplayName("a tie goes to the discount listed first")
    void tieGoesFirst() {
        Discount first = new PercentOff("First 10%", 10, 0, ProductSpec.any());
        Discount second = new PercentOff("Second 10%", 10, 0, ProductSpec.any());

        Receipt receipt = new Checkout(new BestOf(List.of(first, second))).total(cart);

        assertEquals(List.of(new Saving("First 10%", 347)), receipt.savings());
    }

    @Test
    @DisplayName("an empty stack or best-of saves nothing")
    void emptyComposites() {
        assertEquals(List.of(), new Checkout(new AllOf(List.of())).total(cart).savings());
        assertEquals(List.of(), new Checkout(new BestOf(List.of())).total(cart).savings());
    }

    @Test
    @DisplayName("the cap trims the last saving so the receipt still adds up")
    void capTrimsLastSaving() {
        Cart small = new Cart();
        small.add(CROISSANT, 2);
        Discount stack = new AllOf(List.of(
                new PercentOff("60% off", 60, 0, ProductSpec.any()),
                new PercentOff("50% off", 50, 0, ProductSpec.any()),
                new PercentOff("40% off", 40, 0, ProductSpec.any())));

        Receipt receipt = new Checkout(stack).total(small);

        assertEquals(List.of(new Saving("60% off", 390), new Saving("50% off", 260)), receipt.savings());
        assertEquals(receipt.subtotalCents(), receipt.savedCents());
    }

    @Test
    @DisplayName("best-of compares whole stacks, not single lines")
    void comparesWholeStacks() {
        Discount rule = new BestOf(List.of(TEN_PERCENT, new AllOf(List.of(BAKERY_DEAL, DRINKS_DEAL))));

        Receipt receipt = new Checkout(rule).total(cart);

        assertEquals(610, receipt.savedCents());
    }

    @Test
    @DisplayName("stacks nest inside stacks")
    void stacksInStacks() {
        Discount nested = new AllOf(List.of(new AllOf(List.of(TEN_PERCENT, BAKERY_DEAL)), DRINKS_DEAL));

        assertEquals(957, new Checkout(nested).total(cart).savedCents());
    }

    @Test
    @DisplayName("best-of with nothing that applies saves nothing")
    void nothingApplies() {
        Cart one = new Cart();
        one.add(CROISSANT, 1);

        assertEquals(List.of(), new Checkout(new BestOf(List.of(TEN_PERCENT, DRINKS_DEAL))).total(one).savings());
    }

    @Test
    @DisplayName("a composite's parts cannot change after it is built")
    void defensiveCopy() {
        List<Discount> parts = new ArrayList<>(List.of(TEN_PERCENT, BAKERY_DEAL));
        Discount stack = new AllOf(parts);
        Discount best = new BestOf(parts);

        parts.clear();

        assertEquals(672, new Checkout(stack).total(cart).savedCents());
        assertEquals(347, new Checkout(best).total(cart).savedCents());
    }

    @Test
    @DisplayName("a composite needs a list of discounts, with no gaps in it")
    void noNulls() {
        assertThrows(NullPointerException.class, () -> new AllOf(null));
        assertThrows(NullPointerException.class, () -> new BestOf(Arrays.asList(TEN_PERCENT, null)));
    }
}
