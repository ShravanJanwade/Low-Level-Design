package dailygrind.happyhour;

import java.time.LocalTime;

/** The menu board by the counter, with a banner during happy hour. */
public class MenuBoard {
    public String banner(LocalTime time) {
        if (time.getHour() >= 15 && time.getHour() < 17) {
            return "Happy hour: 20% off until 5 pm";
        }
        return "Fresh coffee all day";
    }
}
