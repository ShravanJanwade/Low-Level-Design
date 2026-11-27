package dailygrind.waitlist;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** These tests never name a class that moves, so they pass before and after the classes are sorted. */
@DisplayName("The waitlist")
class WaitlistTest {
    @Test
    @DisplayName("parties get ticket numbers in the order they join")
    void ticketsInOrder() {
        var waitlist = WaitlistApp.start();

        var maya = waitlist.join("Maya", 6);
        var sam = waitlist.join("Sam", 2);

        assertEquals(1, maya.ticket());
        assertEquals(2, sam.ticket());
    }

    @Test
    @DisplayName("a free table calls the first party in line that fits it")
    void firstPartyThatFits() {
        var waitlist = WaitlistApp.start();
        waitlist.join("Maya", 6);
        waitlist.join("Sam", 2);

        assertEquals("Sam", waitlist.callNext(4).name());
    }

    @Test
    @DisplayName("a party that is called leaves the line")
    void calledPartyLeaves() {
        var waitlist = WaitlistApp.start();
        waitlist.join("Maya", 6);

        waitlist.callNext(6);

        assertEquals(0, waitlist.waiting());
    }

    @Test
    @DisplayName("when nobody waiting fits the table, callNext throws NobodyFitsException")
    void nobodyFits() {
        var waitlist = WaitlistApp.start();
        waitlist.join("Maya", 6);

        RuntimeException thrown = assertThrows(RuntimeException.class, () -> waitlist.callNext(2));

        assertEquals("NobodyFitsException", thrown.getClass().getSimpleName());
    }
}
