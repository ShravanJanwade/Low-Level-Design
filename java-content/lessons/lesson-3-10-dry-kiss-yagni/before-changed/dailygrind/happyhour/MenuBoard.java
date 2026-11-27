package dailygrind.happyhour;

import java.time.LocalTime;

/** The menu board by the counter, with a banner during happy hour. */
public class MenuBoard {
    public String banner(LocalTime time) {
        if (time.getHour() >= 14 && time.getHour() < 16) {
            return "Happy hour: 20% off until 4 pm";
        }
        return "Fresh coffee all day";
    }
}
