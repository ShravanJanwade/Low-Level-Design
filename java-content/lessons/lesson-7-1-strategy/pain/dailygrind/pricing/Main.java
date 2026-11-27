package dailygrind.pricing;

/** Prints three prices with the original calculator, including one with a typo. */
public class Main {
    public static void main(String[] args) {
        PriceCalculator calculator = new PriceCalculator();
        System.out.println(calculator.totalCents(500, "HAPPY_HOUR"));
        System.out.println(calculator.totalCents(500, "STUDENT"));
        System.out.println(calculator.totalCents(500, "HAPY_HOUR")); // the typo charges full price
    }
}
