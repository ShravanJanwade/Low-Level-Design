package dailygrind.loyalty;

/** Settings for every loyalty tier we might offer one day. Marketing has never asked for tiers. */
public record LoyaltyOptions(String tier, int stampsPerFreeDrink, String currency, int expiryDays) {
    public static LoyaltyOptions forTier(String tier) {
        return switch (tier) {
            case "standard" -> new LoyaltyOptions("standard", 12, "USD", 365);
            case "gold" -> new LoyaltyOptions("gold", 8, "USD", 730);
            default -> throw new IllegalArgumentException("No tier named " + tier);
        };
    }
}
