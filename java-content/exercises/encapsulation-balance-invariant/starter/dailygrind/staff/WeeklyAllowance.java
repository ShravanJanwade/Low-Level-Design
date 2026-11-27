package dailygrind.staff;

import java.util.List;

/** Adds each barista's weekly allowance to their meal card. */
public class WeeklyAllowance {
    public static final long ALLOWANCE_CENTS = 2_500;

    public void payOut(List<MealCard> cards) {
        for (MealCard card : cards) {
            card.setBalanceCents(card.balanceCents + ALLOWANCE_CENTS);
        }
    }
}
