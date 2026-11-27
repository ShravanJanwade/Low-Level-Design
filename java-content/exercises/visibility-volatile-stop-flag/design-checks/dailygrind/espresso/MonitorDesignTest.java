package dailygrind.espresso;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.atomic.LongAdder;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MonitorDesignTest {
    @Test
    @DisplayName("TemperatureMonitor's stop flag is volatile, or an AtomicBoolean")
    void stopFlagIsVisible() {
        assertTrue(
                visible(boolean.class, AtomicBoolean.class),
                "A plain boolean written by stop() may never be seen by the worker."
                        + " Make running volatile, or use an AtomicBoolean.");
    }

    @Test
    @DisplayName("TemperatureMonitor publishes its ShiftSummary through a volatile field or an AtomicReference")
    void summaryIsPublished() {
        assertTrue(
                visible(ShiftSummary.class, AtomicReference.class),
                "Another thread may never see a summary published through a plain field."
                        + " Make summary volatile, or use an AtomicReference.");
    }

    @Test
    @DisplayName("TemperatureMonitor publishes its count through a volatile field, an AtomicLong or a LongAdder")
    void countIsPublished() {
        assertTrue(
                visible(long.class, AtomicLong.class) || visible(long.class, LongAdder.class),
                "Other threads may never see the count change through a plain long."
                        + " Make readings volatile, or use an AtomicLong.");
    }

    @Test
    @DisplayName("ShiftSummary keeps only final fields, so it is safe to share once built")
    void summaryIsImmutable() {
        for (Field field : ShiftSummary.class.getDeclaredFields()) {
            if (!Modifier.isStatic(field.getModifiers())) {
                assertTrue(Modifier.isFinal(field.getModifiers()), field.getName() + " should be final");
            }
        }
    }

    /**
     * True when every instance field of the plain type is volatile (and there is one), or when the
     * value lives in the atomic type and no plain field of that type is left.
     */
    private static boolean visible(Class<?> plain, Class<?> atomic) {
        List<Field> plainFields = instanceFields(plain);
        if (!plainFields.isEmpty()) {
            return plainFields.stream().allMatch(f -> Modifier.isVolatile(f.getModifiers()));
        }
        return !instanceFields(atomic).isEmpty();
    }

    private static List<Field> instanceFields(Class<?> type) {
        List<Field> fields = new ArrayList<>();
        for (Field field : TemperatureMonitor.class.getDeclaredFields()) {
            if (field.getType() == type && !Modifier.isStatic(field.getModifiers())) {
                fields.add(field);
            }
        }
        return fields;
    }
}
