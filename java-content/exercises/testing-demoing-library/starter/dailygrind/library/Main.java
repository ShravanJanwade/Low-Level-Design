package dailygrind.library;

import java.time.Clock;

/** The demo for the interviewer. Rewrite it so it tells the library's story. */
public class Main {
    public static void main(String[] args) {
        Library library = Libraries.open(Clock.systemDefaultZone());
        System.out.println("Due: " + library.borrow("Maya", "Dune"));
    }
}
