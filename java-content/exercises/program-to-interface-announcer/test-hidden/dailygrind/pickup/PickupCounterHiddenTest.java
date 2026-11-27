package dailygrind.pickup;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("A pickup counter declared by role, more cases")
class PickupCounterHiddenTest {
    @Test
    @DisplayName("the loudspeaker still calls the message out")
    void loudspeakerStillAnnounces() {
        Loudspeaker speaker = new Loudspeaker();
        construct(speaker).orderReady("Ben", "mocha");
        assertEquals(List.of("LOUDSPEAKER: Ben, your mocha is ready"), speaker.played());
    }

    @Test
    @DisplayName("callers cannot change the counter's history")
    void historyCannotBeChangedFromOutside() {
        PickupCounter counter = construct(new Loudspeaker());
        counter.orderReady("Ana", "latte");
        List<String> history = counter.history();
        try {
            history.add("Eve, your fake order is ready");
        } catch (UnsupportedOperationException expected) {
            // A read-only list is one good answer.
        }
        assertEquals(List.of("Ana, your latte is ready"), counter.history());
    }

    @Test
    @DisplayName("the display board shows the latest three messages, oldest first")
    void displayBoardShowsOldestFirst() {
        Object board = newDisplayBoard();
        PickupCounter counter = construct(board);
        for (String customer : List.of("Ana", "Ben", "Caro", "Dev")) {
            counter.orderReady(customer, "tea");
        }
        assertEquals(
                List.of("Ben, your tea is ready", "Caro, your tea is ready", "Dev, your tea is ready"),
                showing(board));
    }

    @Test
    @DisplayName("refuses to be created without an announcer")
    void refusesAMissingAnnouncer() {
        assertThrows(NullPointerException.class, () -> construct(null));
    }

    private static Class<?> announcerType() {
        try {
            return Class.forName("dailygrind.pickup.Announcer");
        } catch (ClassNotFoundException e) {
            return fail("Create an interface named Announcer in package dailygrind.pickup");
        }
    }

    private static PickupCounter construct(Object announcer) {
        try {
            return PickupCounter.class.getConstructor(announcerType()).newInstance(announcer);
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException runtime) {
                throw runtime;
            }
            return fail("PickupCounter's constructor threw " + e.getCause());
        } catch (ReflectiveOperationException e) {
            return fail("Give PickupCounter a public constructor that takes an Announcer, and make Loudspeaker implement it");
        }
    }

    private static Object newDisplayBoard() {
        try {
            return Class.forName("dailygrind.pickup.DisplayBoard").getDeclaredConstructor().newInstance();
        } catch (ReflectiveOperationException e) {
            return fail("Create a class named DisplayBoard with a public no-argument constructor");
        }
    }

    @SuppressWarnings("unchecked")
    private static List<String> showing(Object board) {
        try {
            return (List<String>) board.getClass().getMethod("showing").invoke(board);
        } catch (ReflectiveOperationException e) {
            return fail("Give DisplayBoard a public method List<String> showing()");
        }
    }
}
