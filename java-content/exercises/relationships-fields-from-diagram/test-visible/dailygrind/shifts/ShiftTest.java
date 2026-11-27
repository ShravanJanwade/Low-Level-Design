package dailygrind.shifts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Shift and Barista")
class ShiftTest {
    @Test
    @DisplayName("a shift reports its manager's name")
    void reportsManagerName() {
        Shift shift = newShift(new Manager("Maya"), List.of(new Barista("Ana")));
        assertEquals("Maya", shift.managerName());
    }

    @Test
    @DisplayName("a shift counts the baristas it was given")
    void countsBaristas() {
        Shift shift = newShift(new Manager("Maya"), List.of(new Barista("Ana"), new Barista("Ben")));
        assertEquals(2, shift.baristaCount());
    }

    @Test
    @DisplayName("addTask creates tasks inside the shift")
    void addsTasks() {
        Shift shift = newShift(new Manager("Maya"), List.of(new Barista("Ana")));
        shift.addTask("Descale the espresso machine");
        shift.addTask("Restock oat milk");
        assertEquals(2, shift.taskCount());
    }

    @Test
    @DisplayName("a barista grinds with the grinder passed in")
    void grindsWithTheGrinderPassedIn() {
        String result = grindFor(new Barista("Ana"), "latte", new Grinder("G-7"));
        assertEquals("Ana ground beans for a latte (grinder G-7)", result);
    }

    /** Calls the constructor the diagram shows, so these tests compile before it exists. */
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

    /** Calls grindFor by name, so these tests compile before the method exists. */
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
