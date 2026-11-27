package dailygrind.bookings;

import java.time.LocalDate;

/** Books Friday's three tables, takes one cancellation and one late booking, then prints the sheet. */
public class Main {
    private static final LocalDate FRIDAY = LocalDate.of(2026, 11, 27);

    public static void main(String[] args) {
        BookingService service = new BookingService(new TillDatabase());
        service.book("Maya", 2, 1, FRIDAY);
        service.book("Sam", 4, 2, FRIDAY);
        service.book("Priya", 6, 3, FRIDAY);
        service.cancel("B-1");
        service.book("Lee", 2, 1, FRIDAY);

        new EveningReport(service).linesFor(FRIDAY).forEach(System.out::println);
    }
}
