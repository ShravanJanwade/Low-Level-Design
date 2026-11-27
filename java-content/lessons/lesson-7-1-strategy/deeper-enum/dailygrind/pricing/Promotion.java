package dailygrind.pricing;

/** A closed set of promotions as enum constants, each with its own rule. */
public enum Promotion implements PricingStrategy {
    HAPPY_HOUR {
        @Override
        public long apply(long subtotalCents) {
            return subtotalCents * 80 / 100;
        }
    },
    STUDENT {
        @Override
        public long apply(long subtotalCents) {
            return Math.max(subtotalCents - 100, 0);
        }
    }
}
