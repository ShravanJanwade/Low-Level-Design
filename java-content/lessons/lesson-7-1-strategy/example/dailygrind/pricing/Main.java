package dailygrind.pricing;

/** Runs the same checkout code with two different pricing strategies. */
public class Main {
    public static void main(String[] args) {
        Checkout happyHour = new Checkout(new HappyHourPricing());
        System.out.println(happyHour.totalCents(500)); // 400

        PricingStrategy regular = subtotal -> subtotal; // a lambda is a strategy too
        System.out.println(new Checkout(regular).totalCents(500)); // 500
    }
}
