package dailygrind.happyhour;

import java.time.LocalTime;

/** The menu board by the counter, with a banner during happy hour. */
public final class MenuBoard {
    public String banner(LocalTime time) {
        if (HappyHour.isOn(time)) {
            return "Happy hour: " + HappyHour.offer();
        }
        return "Fresh coffee all day";
    }
}
