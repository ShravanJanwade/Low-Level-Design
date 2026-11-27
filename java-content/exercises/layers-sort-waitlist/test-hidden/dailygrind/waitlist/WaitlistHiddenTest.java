package dailygrind.waitlist;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The waitlist, more cases")
class WaitlistHiddenTest {
    @Test
    @DisplayName("a party of more than eight cannot join")
    void tooLarge() {
        var waitlist = WaitlistApp.start();

        assertThrows(IllegalArgumentException.class, () -> waitlist.join("Office party", 9));
    }

    @Test
    @DisplayName("a party needs a name")
    void blankName() {
        var waitlist = WaitlistApp.start();

        assertThrows(IllegalArgumentException.class, () -> waitlist.join(" ", 2));
    }

    @Test
    @DisplayName("an empty line has nobody to call")
    void emptyLine() {
        var waitlist = WaitlistApp.start();

        RuntimeException thrown = assertThrows(RuntimeException.class, () -> waitlist.callNext(4));

        assertEquals("NobodyFitsException", thrown.getClass().getSimpleName());
    }

    @Test
    @DisplayName("when several parties fit, the one at the front is called first")
    void frontOfTheLine() {
        var waitlist = WaitlistApp.start();
        waitlist.join("Maya", 2);
        waitlist.join("Sam", 2);

        assertEquals("Maya", waitlist.callNext(4).name());
    }

    @Test
    @DisplayName("two waitlists keep separate lines")
    void separateLines() {
        var upstairs = WaitlistApp.start();
        var terrace = WaitlistApp.start();

        upstairs.join("Maya", 2);

        assertEquals(1, upstairs.waiting());
        assertEquals(0, terrace.waiting());
    }
}
