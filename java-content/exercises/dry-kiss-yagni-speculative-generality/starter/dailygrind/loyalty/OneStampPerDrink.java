package dailygrind.loyalty;

/** The only reward rule Daily Grind has ever run: one stamp per drink. */
public class OneStampPerDrink implements RewardRule {
    @Override
    public int stampsFor(int drinks) {
        return drinks;
    }
}
