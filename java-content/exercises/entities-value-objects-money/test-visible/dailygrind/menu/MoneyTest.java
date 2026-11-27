package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Money, and an order priced in Money")
class MoneyTest {
    @Test
    @DisplayName("two amounts with the same cents are equal")
    void equalByValue() {
        assertEquals(Money.ofCents(450), Money.ofCents(450));
    }

    @Test
    @DisplayName("plus adds two amounts exactly")
    void plusAdds() {
        assertEquals(Money.ofCents(330), Money.ofCents(110).plus(Money.ofCents(220)));
    }

    @Test
    @DisplayName("times multiplies by a quantity")
    void timesMultiplies() {
        assertEquals(Money.ofCents(330), Money.ofCents(110).times(3));
    }

    @Test
    @DisplayName("toString shows dollars and cents, such as $4.50")
    void readableText() {
        assertEquals("$4.50", Money.ofCents(450).toString());
    }

    @Test
    @DisplayName("three espressos at $1.10 total exactly $3.30")
    void orderTotalIsExact() {
        Order order = new Order("A-17");
        order.add(menuItem("espresso", Money.ofCents(110)), 3);
        assertEquals(Money.ofCents(330), total(order));
    }

    /** Builds a MenuItem by reflection, so this test compiles while MenuItem still takes a double. */
    private static MenuItem menuItem(String name, Money price) {
        try {
            return MenuItem.class.getConstructor(String.class, Money.class).newInstance(name, price);
        } catch (NoSuchMethodException e) {
            return fail("Change the constructor to MenuItem(String name, Money price)");
        } catch (InvocationTargetException e) {
            throw unwrap(e);
        } catch (ReflectiveOperationException e) {
            return fail("Could not create a MenuItem: " + e);
        }
    }

    /** Calls Order.total() by reflection, so this test compiles while it still returns a double. */
    private static Money total(Order order) {
        try {
            Object total = Order.class.getMethod("total").invoke(order);
            if (total instanceof Money money) {
                return money;
            }
            return fail("Order.total() should return Money, not " + total.getClass().getSimpleName());
        } catch (InvocationTargetException e) {
            throw unwrap(e);
        } catch (ReflectiveOperationException e) {
            return fail("Order needs a public total() method: " + e);
        }
    }

    private static RuntimeException unwrap(InvocationTargetException e) {
        Throwable cause = e.getCause();
        return cause instanceof RuntimeException runtime ? runtime : new IllegalStateException(cause);
    }
}
