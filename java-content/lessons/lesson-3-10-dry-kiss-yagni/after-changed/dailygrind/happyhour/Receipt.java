package dailygrind.happyhour;

import java.time.LocalTime;

/** The receipt, which shows what happy hour saved the customer. */
public final class Receipt {
    public String savingsLine(long listPriceCents, LocalTime time) {
        if (HappyHour.isOn(time)) {
            return "Happy hour saved you " + HappyHour.savingCents(listPriceCents) + " cents";
        }
        return "";
    }
}
