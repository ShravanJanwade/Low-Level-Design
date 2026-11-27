package dailygrind.stations;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.Arrays;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class StationsDesignTest {
    @Test
    @DisplayName("Order holds a reference to its Drink")
    void orderHoldsItsDrink() {
        assertTrue(
                hasField(Order.class, Drink.class),
                "The kitchen goes from an order to its drink, so Order needs a Drink field");
    }

    @Test
    @DisplayName("Order holds an optional reference to its Table")
    void orderHoldsItsTable() {
        boolean found = Arrays.stream(Order.class.getDeclaredFields())
                .anyMatch(f -> f.getType() == Table.class || isOptionalOf(f.getGenericType(), Table.class));
        assertTrue(found, "The ticket goes from an order to its table, so Order needs a Table field that may be empty");
    }

    @Test
    @DisplayName("Drink and Table hold no references back to orders")
    void noBackReferencesToOrders() {
        for (Class<?> type : new Class<?>[] {Drink.class, Table.class}) {
            for (Field field : type.getDeclaredFields()) {
                assertFalse(
                        mentions(field.getGenericType(), Order.class),
                        type.getSimpleName() + "." + field.getName()
                                + " points back at orders. Nothing needs that direction, so keep the link one-way");
            }
        }
    }

    @Test
    @DisplayName("Barista and Station each hold a reference to the other (a two-way link)")
    void baristaAndStationLinkBothWays() {
        assertTrue(hasField(Station.class, Barista.class), "The rota goes from a station to its barista: give Station a Barista field");
        assertTrue(hasField(Barista.class, Station.class), "The barista app goes from a barista to their station: give Barista a Station field");
    }

    @Test
    @DisplayName("Only code in the package can change a barista's station")
    void onlyTheOwningSideChangesTheLink() {
        for (Method method : Barista.class.getDeclaredMethods()) {
            boolean takesStation = Arrays.asList(method.getParameterTypes()).contains(Station.class);
            assertFalse(
                    takesStation && Modifier.isPublic(method.getModifiers()),
                    "Barista." + method.getName() + "(Station) is public, so outside code could break the link."
                            + " Make it package-private and let Station.assign and release call it");
        }
    }

    private static boolean hasField(Class<?> owner, Class<?> type) {
        return Arrays.stream(owner.getDeclaredFields()).anyMatch(f -> f.getType() == type);
    }

    private static boolean isOptionalOf(Type type, Class<?> element) {
        return type instanceof ParameterizedType parameterized
                && parameterized.getRawType() == Optional.class
                && parameterized.getActualTypeArguments()[0] == element;
    }

    private static boolean mentions(Type type, Class<?> target) {
        if (type == target) {
            return true;
        }
        if (type instanceof ParameterizedType parameterized) {
            return Arrays.stream(parameterized.getActualTypeArguments()).anyMatch(t -> mentions(t, target));
        }
        return false;
    }
}
