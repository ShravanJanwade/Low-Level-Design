package dailygrind.pickup;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("A pickup counter declared by role")
class PickupCounterTest {
    @Test
    @DisplayName("the counter announces through any Announcer it is given")
    void announcesThroughAnyAnnouncer() {
        List<String> heard = new ArrayList<>();
        counterWith(recordingAnnouncer(heard)).orderReady("Ana", "latte");
        assertEquals(List.of("Ana, your latte is ready"), heard);
    }

    @Test
    @DisplayName("history lists what the counter called, in order")
    void historyListsTheCalls() {
        PickupCounter counter = counterWith(recordingAnnouncer(new ArrayList<>()));
        counter.orderReady("Ana", "latte");
        counter.orderReady("Ben", "mocha");
        List<String> history = counter.history();
        assertEquals(List.of("Ana, your latte is ready", "Ben, your mocha is ready"), history);
    }

    @Test
    @DisplayName("the display board shows a message it is given")
    void displayBoardShowsAMessage() {
        Object board = displayBoard();
        announce(board, "Ana, your latte is ready");
        assertEquals(List.of("Ana, your latte is ready"), showing(board));
    }

    @Test
    @DisplayName("the display board keeps only the three latest messages")
    void displayBoardKeepsThreeMessages() {
        Object board = displayBoard();
        for (String customer : List.of("Ana", "Ben", "Caro", "Dev")) {
            announce(board, customer + ", your tea is ready");
        }
        assertEquals(3, showing(board).size());
    }

    private static Class<?> announcerType() {
        try {
            Class<?> type = Class.forName("dailygrind.pickup.Announcer");
            if (!type.isInterface()) {
                return fail("Announcer must be an interface");
            }
            return type;
        } catch (ClassNotFoundException e) {
            return fail("Create an interface named Announcer in package dailygrind.pickup");
        }
    }

    /** An Announcer made at run time from the interface: it records every message. */
    private static Object recordingAnnouncer(List<String> heard) {
        Class<?> type = announcerType();
        return Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, (proxy, method, args) -> {
            switch (method.getName()) {
                case "announce":
                    heard.add((String) args[0]);
                    return null;
                case "hashCode":
                    return System.identityHashCode(proxy);
                case "equals":
                    return proxy == args[0];
                default:
                    return "recording announcer";
            }
        });
    }

    private static PickupCounter counterWith(Object announcer) {
        try {
            return PickupCounter.class.getConstructor(announcerType()).newInstance(announcer);
        } catch (NoSuchMethodException e) {
            return fail("Give PickupCounter a public constructor that takes an Announcer");
        } catch (ReflectiveOperationException e) {
            return fail("PickupCounter's constructor threw " + e.getCause());
        }
    }

    private static Object displayBoard() {
        try {
            Class<?> type = Class.forName("dailygrind.pickup.DisplayBoard");
            if (!announcerType().isAssignableFrom(type)) {
                return fail("DisplayBoard must implement Announcer");
            }
            return type.getDeclaredConstructor().newInstance();
        } catch (ClassNotFoundException e) {
            return fail("Create a class named DisplayBoard in package dailygrind.pickup");
        } catch (ReflectiveOperationException e) {
            return fail("DisplayBoard needs a public constructor that takes no arguments");
        }
    }

    private static void announce(Object announcer, String message) {
        try {
            announcerType().getMethod("announce", String.class).invoke(announcer, message);
        } catch (NoSuchMethodException e) {
            fail("Announcer needs a method void announce(String message)");
        } catch (ReflectiveOperationException e) {
            fail("announce threw " + e.getCause());
        }
    }

    @SuppressWarnings("unchecked")
    private static List<String> showing(Object board) {
        try {
            return (List<String>) board.getClass().getMethod("showing").invoke(board);
        } catch (NoSuchMethodException e) {
            return fail("Give DisplayBoard a public method List<String> showing()");
        } catch (ReflectiveOperationException e) {
            return fail("showing threw " + e.getCause());
        }
    }
}
