package dailygrind.shifts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Shift and Barista, hidden cases")
class ShiftHiddenTest {
    @Test
    @DisplayName("a new shift starts with no tasks")
    void startsWithNoTasks() {
        assertEquals(0, newShift(new Manager("Maya"), List.of(new Barista("Ana"))).taskCount());
    }

    @Test
    @DisplayName("a shift keeps its own copy of the barista list")
    void copiesTheBaristaList() {
        List<Barista> rota = new ArrayList<>(List.of(new Barista("Ana")));
        Shift shift = newShift(new Manager("Maya"), rota);
        rota.add(new Barista("Ben"));
        assertEquals(1, shift.baristaCount());
    }

    @Test
    @DisplayName("two shifts can share the same barista")
    void shiftsShareABarista() {
        Barista ana = new Barista("Ana");
        Shift morning = newShift(new Manager("Maya"), List.of(ana));
        Shift evening = newShift(new Manager("Leo"), List.of(ana));
        assertEquals(1, morning.baristaCount());
        assertEquals(1, evening.baristaCount());
    }

    @Test
    @DisplayName("a shift rejects a missing manager")
    void rejectsMissingManager() {
        assertThrows(NullPointerException.class, () -> newShift(null, List.of(new Barista("Ana"))));
    }

    @Test
    @DisplayName("the same barista can use a different grinder for each drink")
    void usesADifferentGrinderEachTime() {
        Barista ana = new Barista("Ana");
        assertEquals("Ana ground beans for a mocha (grinder G-8)", grindFor(ana, "mocha", new Grinder("G-8")));
        assertEquals("Ana ground beans for a latte (grinder G-9)", grindFor(ana, "latte", new Grinder("G-9")));
    }

    private static Shift newShift(Manager manager, List<Barista> baristas) {
        try {
            return Shift.class.getConstructor(Manager.class, List.class).newInstance(manager, baristas);
        } catch (NoSuchMethodException e) {
            return fail("Add the constructor from the diagram: public Shift(Manager manager, List<Barista> baristas)");
        } catch (InvocationTargetException e) {
            throw unwrap(e);
        } catch (ReflectiveOperationException e) {
            return fail("Shift's constructor could not be called: " + e);
        }
    }

    private static String grindFor(Barista barista, String drink, Grinder grinder) {
        try {
            return (String) Barista.class.getMethod("grindFor", String.class, Grinder.class).invoke(barista, drink, grinder);
        } catch (NoSuchMethodException e) {
            return fail("Add the method from the diagram: public String grindFor(String drink, Grinder grinder)");
        } catch (InvocationTargetException e) {
            throw unwrap(e);
        } catch (ReflectiveOperationException e) {
            return fail("grindFor could not be called: " + e);
        }
    }

    private static RuntimeException unwrap(InvocationTargetException e) {
        if (e.getCause() instanceof RuntimeException runtime) {
            return runtime;
        }
        return new IllegalStateException(e.getCause());
    }
}
