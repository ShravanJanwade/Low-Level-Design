package dailygrind.welcome;

import java.time.LocalTime;

/** Builds the line the barista's screen shows when a regular walks in. */
public class Greeting {
    private static final LocalTime NOON = LocalTime.of(11, 0);

    public String forCustomer(String name, LocalTime time) {
        String partOfDay = time.isBefore(NOON) ? "Good morning" : "Good afternoon";
        return partOfDay + ", " + name + ".";
    }
}
