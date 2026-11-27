package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Constructor;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class StampLedgerDesignTest {
    @Test
    @DisplayName("StampLedger has no constructor other classes can call")
    void constructorsArePrivate() {
        for (Constructor<?> constructor : StampLedger.class.getDeclaredConstructors()) {
            assertTrue(
                    Modifier.isPrivate(constructor.getModifiers()),
                    "Keep every constructor private, so no till can build a second ledger with new");
        }
    }

    @Test
    @DisplayName("getInstance() is a public static method that returns a StampLedger")
    void getInstanceIsTheWayIn() {
        Method getInstance = getInstanceMethod();
        int modifiers = getInstance.getModifiers();
        assertTrue(Modifier.isStatic(modifiers), "getInstance() must stay static");
        assertTrue(Modifier.isPublic(modifiers), "getInstance() must stay public");
        assertEquals(StampLedger.class, getInstance.getReturnType(), "getInstance() must return a StampLedger");
    }

    @Test
    @DisplayName("StampLedger cannot be subclassed into a second ledger")
    void cannotBeSubclassed() {
        Class<StampLedger> type = StampLedger.class;
        assertTrue(
                type.isEnum() || Modifier.isFinal(type.getModifiers()),
                "Keep StampLedger final (or make it an enum), so no subclass can add another instance");
    }

    private static Method getInstanceMethod() {
        try {
            return StampLedger.class.getDeclaredMethod("getInstance");
        } catch (NoSuchMethodException e) {
            return fail("Keep the method getInstance() with no parameters; the tills call it");
        }
    }
}
