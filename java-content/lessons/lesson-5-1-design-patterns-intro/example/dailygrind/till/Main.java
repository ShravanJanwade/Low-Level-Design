package dailygrind.till;

/** Prices a 400-cent latte in every size, at the regular price and in happy hour. */
public class Main {
    private static final long LATTE_CENTS = 400;

    public static void main(String[] args) {
        Till regular = new Till(price -> price);
        Till happyHour = new Till(new HappyHour());
        for (CupSize size : CupSize.values()) {
            long full = regular.priceCents(LATTE_CENTS, size);
            long discounted = happyHour.priceCents(LATTE_CENTS, size);
            System.out.println(size + ": " + full + " cents, " + discounted + " in happy hour");
        }
    }
}
