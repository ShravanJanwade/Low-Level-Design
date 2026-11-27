package dailygrind.reservations;

import java.time.LocalTime;

/** Books and cancels with the old API. Can you tell which call does what? */
public class Main {
    public static void main(String[] args) {
        ReservationManager manager = new ReservationManager(2);
        LocalTime noon = LocalTime.of(12, 0);
        System.out.println(manager.process("Ana", 2, noon, false));
        System.out.println(manager.process("Ana", 2, noon, true));
        System.out.println(manager.get("Ana"));
    }
}
