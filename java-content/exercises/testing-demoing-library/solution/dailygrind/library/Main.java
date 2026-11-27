package dailygrind.library;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;

/** The demo: two and a half weeks at the café's lending shelf, told in the order it happens. */
public class Main {
    public static void main(String[] args) {
        FakeClock clock = new FakeClock(Instant.parse("2026-03-02T10:00:00Z"));
        Library library = Libraries.open(clock);

        say(clock, "Maya borrows Dune, due " + library.borrow("Maya", "Dune"));
        say(clock, "Maya borrows Emma, due " + library.borrow("Maya", "Emma"));
        try {
            library.borrow("Sam", "Dune");
        } catch (IllegalStateException e) {
            say(clock, "Sam asks for Dune: refused, " + e.getMessage());
        }

        clock.advance(Duration.ofDays(14));
        say(clock, "Maya returns Dune on its due date: fine " + library.giveBack("Dune") + " cents");
        clock.advance(Duration.ofDays(3));
        say(clock, "Maya returns Emma 3 days late: fine " + library.giveBack("Emma") + " cents");
    }

    private static void say(FakeClock clock, String line) {
        System.out.println(LocalDate.now(clock) + "  " + line);
    }
}
