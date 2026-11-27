package dailygrind.discounts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MealDealDiscount, hidden cases")
class MealDealDiscountHiddenTest {
    @Test
    @DisplayName("an empty order gets nothing off")
    void emptyOrder() {
        assertEquals(0, mealDeal().amountOffCents(new Order(List.of())));
    }

    @Test
    @DisplayName("three drinks and five pastries make three deals")
    void limitedByDrinks() {
        Order order =
                new Order(
                        List.of(
                                new OrderLine("mocha", Category.DRINK, 500, 3),
                                new OrderLine("muffin", Category.PASTRY, 300, 5)));
        assertEquals(300, mealDeal().amountOffCents(order));
    }

    @Test
    @DisplayName("merchandise never counts toward a deal")
    void merchDoesNotCount() {
        Order order =
                new Order(
                        List.of(
                                new OrderLine("mug", Category.MERCH, 1200, 1),
                                new OrderLine("latte", Category.DRINK, 450, 1)));
        assertEquals(0, mealDeal().amountOffCents(order));
    }

    @Test
    @DisplayName("the checkout total never drops below zero")
    void neverBelowZero() {
        Order order =
                new Order(
                        List.of(
                                new OrderLine("espresso", Category.DRINK, 60, 1),
                                new OrderLine("biscuit", Category.PASTRY, 30, 1)));
        assertEquals(0, new Checkout(List.of(mealDeal())).totalCents(order));
    }

    @Test
    @DisplayName("the receipt calls it a meal deal")
    void name() {
        assertEquals("meal deal", mealDeal().name());
    }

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
