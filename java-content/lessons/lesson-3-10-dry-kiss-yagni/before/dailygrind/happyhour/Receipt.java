package dailygrind.happyhour;

import java.time.LocalTime;

/** The receipt, which shows what happy hour saved the customer. */
public class Receipt {
    public String savingsLine(long listPriceCents, LocalTime time) {
        if (time.isAfter(LocalTime.of(15, 0)) && time.isBefore(LocalTime.of(17, 0))) {
            return "Happy hour saved you " + listPriceCents * 20 / 100 + " cents";
        }
        return "";
    }
}
