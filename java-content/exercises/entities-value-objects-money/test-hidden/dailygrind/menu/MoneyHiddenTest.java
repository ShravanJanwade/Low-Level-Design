package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Money, hidden cases")
class MoneyHiddenTest {
    @Test
    @DisplayName("a negative amount is rejected")
    void negativeIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> Money.ofCents(-1));
    }

    @Test
    @DisplayName("toString pads the cents: $0.05 and $10.00")
    void paddedCents() {
        assertEquals("$0.05", Money.ofCents(5).toString());
        assertEquals("$10.00", Money.ofCents(1000).toString());
    }

    @Test
    @DisplayName("plus leaves both amounts unchanged")
    void plusIsImmutable() {
        Money price = Money.ofCents(450);
        Money tip = Money.ofCents(50);
        price.plus(tip);
        assertEquals(Money.ofCents(450), price);
        assertEquals(Money.ofCents(50), tip);
    }

    @Test
    @DisplayName("times zero is nothing")
    void timesZero() {
        assertEquals(Money.ofCents(0), Money.ofCents(450).times(0));
    }

    @Test
    @DisplayName("equal amounts work as one HashMap key")
    void worksAsMapKey() {
        Map<Money, String> sizes = new HashMap<>();
        sizes.put(Money.ofCents(450), "large");
        assertEquals("large", sizes.get(Money.ofCents(450)));
    }

    @Test
    @DisplayName("an empty order totals $0.00")
    void emptyOrder() {
        assertEquals(Money.ofCents(0), total(new Order("A-18")));
    }

    @Test
    @DisplayName("an order adds up lines of different drinks")
    void mixedOrder() {
        Order order = new Order("A-19");
        order.add(menuItem("latte", Money.ofCents(450)), 2);
        order.add(menuItem("cookie", Money.ofCents(195)), 1);
        assertEquals(Money.ofCents(1095), total(order));
    }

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
