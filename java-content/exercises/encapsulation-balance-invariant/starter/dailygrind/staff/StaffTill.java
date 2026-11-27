package dailygrind.staff;

/** Charges staff purchases to their meal cards. */
public class StaffTill {
    public void charge(MealCard card, long priceCents) {
        card.balanceCents = card.balanceCents - priceCents;
    }
}
