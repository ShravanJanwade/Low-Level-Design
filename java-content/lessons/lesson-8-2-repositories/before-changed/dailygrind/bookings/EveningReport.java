package dailygrind.bookings;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** The host's sheet for one evening, read straight out of the till's rows. */
public class EveningReport {
    private final BookingService service;

    public EveningReport(BookingService service) {
        this.service = service;
    }

    public List<String> linesFor(LocalDate date) {
        List<String[]> evening = new ArrayList<>();
        for (String row : service.database().rows("bookings")) {
            String[] columns = row.split(";");
            if (LocalDate.parse(columns[4]).equals(date)) {
                evening.add(columns);
            }
        }
        evening.sort(Comparator.comparingInt(columns -> Integer.parseInt(columns[3])));
        List<String> lines = new ArrayList<>();
        for (String[] columns : evening) {
            lines.add("table " + columns[3] + ": " + columns[0] + " " + columns[1]);
        }
        return lines;
    }
}
