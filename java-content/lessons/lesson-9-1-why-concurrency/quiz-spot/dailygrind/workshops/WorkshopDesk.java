package dailygrind.workshops;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Books seats in the latte-art workshop. One desk serves every customer's thread. */
public final class WorkshopDesk {
    private static int desksOpened;

    private final String title;
    private final List<String> seatNames = List.of("A1", "A2", "B1", "B2");
    private final Map<String, String> bookings = new HashMap<>();
    private int turnedAway;

    public WorkshopDesk(String title) {
        this.title = title;
        desksOpened++;
    }

    public boolean book(String seat, String customer) {
        String wanted = seat.trim();
        if (!seatNames.contains(wanted) || bookings.containsKey(wanted)) {
            turnedAway++;
            return false;
        }
        bookings.put(wanted, customer);
        return true;
    }

    public String title() {
        return title;
    }
}
