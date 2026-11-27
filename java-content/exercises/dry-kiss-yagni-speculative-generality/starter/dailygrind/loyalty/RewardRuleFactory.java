package dailygrind.loyalty;

/** Builds reward rules by name, ready for all the rules we might add one day. */
public final class RewardRuleFactory {
    private RewardRuleFactory() {}

    public static RewardRule create(String name) {
        return switch (name) {
            case "ONE_PER_DRINK" -> new OneStampPerDrink();
            default -> throw new IllegalArgumentException("No reward rule named " + name);
        };
    }
}
