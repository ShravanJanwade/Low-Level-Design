package dailygrind.discounts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MealDealDiscount")
class MealDealDiscountTest {
    private static final OrderLine LATTE = new OrderLine("latte", Category.DRINK, 450, 1);
    private static final OrderLine CROISSANT = new OrderLine("croissant", Category.PASTRY, 325, 1);

    @Test
    @DisplayName("takes 100 cents off a drink with a pastry")
    void oneDeal() {
        assertEquals(100, mealDeal().amountOffCents(new Order(List.of(LATTE, CROISSANT))));
    }

    @Test
    @DisplayName("needs a pair: two drinks and one pastry make one deal")
    void countsPairs() {
        Order order = new Order(List.of(new OrderLine("latte", Category.DRINK, 450, 2), CROISSANT));
        assertEquals(100, mealDeal().amountOffCents(order));
    }

    @Test
    @DisplayName("counts quantities, not lines: two lattes and two croissants make two deals")
    void countsQuantities() {
        Order order =
                new Order(
                        List.of(
                                new OrderLine("latte", Category.DRINK, 450, 2),
                                new OrderLine("croissant", Category.PASTRY, 325, 2)));
        assertEquals(200, mealDeal().amountOffCents(order));
    }

    @Test
    @DisplayName("takes nothing off when there is no pastry")
    void noPastry() {
        assertEquals(0, mealDeal().amountOffCents(new Order(List.of(LATTE))));
    }

    @Test
    @DisplayName("Checkout applies the meal deal along with the discounts it already had")
    void stacksInCheckout() {
        Checkout checkout = new Checkout(List.of(new HappyHourDiscount(), mealDeal()));
        Order order = new Order(List.of(LATTE, CROISSANT));
        assertEquals(775 - 50 - 100, checkout.totalCents(order));
        assertEquals(List.of("happy hour -50", "meal deal -100"), checkout.discountLines(order));
    }

    /** Creates your MealDealDiscount by name, so these tests compile before the class exists. */
    private static Discount mealDeal() {
        try {
            Object discount = Class.forName("dailygrind.discounts.MealDealDiscount")
                    .getDeclaredConstructor()
                    .newInstance();
            if (discount instanceof Discount mealDeal) {
                return mealDeal;
            }
            return fail("MealDealDiscount must implement Discount");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named MealDealDiscount in the dailygrind.discounts package");
        } catch (ReflectiveOperationException e) {
            return fail("MealDealDiscount needs a public constructor that takes no arguments");
        }
    }
}
