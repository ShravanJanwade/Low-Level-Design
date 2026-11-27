package dailygrind.pricing;

/** Enum strategies, a method reference, and the anonymous-class form from before Java 8. */
public class Main {
    public static void main(String[] args) {
        System.out.println(Promotion.valueOf("HAPPY_HOUR").apply(500));

        PricingStrategy roundDown = Main::roundDownToDollar;
        System.out.println(roundDown.apply(1_299));

        PricingStrategy classic = new PricingStrategy() {
            @Override
            public long apply(long subtotalCents) {
                return subtotalCents;
            }
        };
        System.out.println(classic.apply(500));
    }

    private static long roundDownToDollar(long subtotalCents) {
        return subtotalCents / 100 * 100;
    }
}
