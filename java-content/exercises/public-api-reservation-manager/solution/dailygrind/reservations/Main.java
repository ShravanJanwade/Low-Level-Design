package dailygrind.reservations;

import java.time.LocalTime;

/** Books, cancels and looks up tables with names that say what each call does. */
public class Main {
    public static void main(String[] args) {
        ReservationManager manager = new ReservationManager(2);
        LocalTime noon = LocalTime.of(12, 0);
        manager.book("Ana", 2, noon);
        manager.book("Ben", 4, noon);
        System.out.println("free at noon: " + manager.freeTablesAt(noon));

        manager.cancel("Ana");
        System.out.println("Ana booked: " + manager.findByName("Ana").isPresent());

        manager.book("Cy", 3, noon);
        try {
            manager.book("Dee", 2, noon);
        } catch (IllegalStateException e) {
            System.out.println("could not book Dee: " + e.getMessage());
        }
    }
}
