package dailygrind.preorders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Field;
import java.lang.reflect.RecordComponent;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class PreOrderDesignTest {
    @Test
    @DisplayName("Pastry is a record with a name and a price in cents")
    void pastryIsARecord() {
        assertRecord("Pastry", "name:String", "priceCents:long");
    }

    @Test
    @DisplayName("PreOrderItem is a record of a Pastry and an int quantity")
    void itemIsARecord() {
        assertRecord("PreOrderItem", "pastry:Pastry", "quantity:int");
    }

    @Test
    @DisplayName("PreOrderStatus is an enum with WAITING, READY and COLLECTED")
    void statusIsAnEnum() {
        Class<?> status = type("PreOrderStatus");
        assertTrue(status.isEnum(), "A status is one of a fixed set of values, so make PreOrderStatus an enum");
        List<String> names = Arrays.stream(status.getEnumConstants()).map(String::valueOf).toList();
        assertEquals(List.of("WAITING", "READY", "COLLECTED"), names, "List the statuses in the order a pre-order moves through them");
    }

    @Test
    @DisplayName("PreOrder is a class that keeps a PreOrderStatus and a LocalTime pickup time")
    void preOrderFields() {
        Class<?> preOrder = type("PreOrder");
        assertFalse(preOrder.isRecord() || preOrder.isEnum(), "A pre-order changes over time, so make it a class");
        assertTrue(hasField(preOrder, type("PreOrderStatus")), "Keep the status in a PreOrderStatus field, not a String or a boolean");
        assertTrue(hasField(preOrder, LocalTime.class), "Keep the pickup time in a java.time.LocalTime field");
    }

    @Test
    @DisplayName("prices, quantities, pickup times and totals are fields or methods, not classes")
    void attributesAreNotClasses() {
        for (String name : List.of("Price", "Quantity", "PickupTime", "Total")) {
            assertFalse(exists(name), name + " is a single value. Store it in a field, or compute it in a method, instead of a class");
        }
    }

    @Test
    @DisplayName("the customer and the shop are not classes here")
    void actorsAreNotClasses() {
        assertFalse(exists("Customer"), "The system only needs the customer's name, so keep it as a String field on PreOrder");
        assertFalse(exists("Shop"), "The shop is the system itself, not a class inside it");
        assertTrue(hasField(type("PreOrder"), String.class), "Keep the customer's name as a String field on PreOrder");
    }

    private static void assertRecord(String className, String... expected) {
        RecordComponent[] parts = type(className).getRecordComponents();
        assertNotNull(parts, className + " is a value with no life of its own, so make it a record");
        List<String> actual = Arrays.stream(parts)
                .map(part -> part.getName() + ":" + part.getType().getSimpleName())
                .toList();
        assertEquals(List.of(expected), actual, className + " should have exactly these components, in this order");
    }

    private static boolean hasField(Class<?> owner, Class<?> fieldType) {
        for (Field field : owner.getDeclaredFields()) {
            if (field.getType() == fieldType) {
                return true;
            }
        }
        return false;
    }

    private static boolean exists(String className) {
        try {
            Class.forName("dailygrind.preorders." + className);
            return true;
        } catch (ClassNotFoundException e) {
            return false;
        }
    }

    private static Class<?> type(String className) {
        try {
            return Class.forName("dailygrind.preorders." + className);
        } catch (ClassNotFoundException e) {
            return fail("Create " + className + " in the dailygrind.preorders package");
        }
    }
}
