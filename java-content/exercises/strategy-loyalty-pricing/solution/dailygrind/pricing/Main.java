package dailygrind.pricing;

/** Prints a 500-cent order under each pricing rule. */
public class Main {
    public static void main(String[] args) {
        System.out.println("Happy hour: " + new Checkout(new HappyHourPricing()).totalCents(500));
        System.out.println("Student: " + new Checkout(new StudentPricing()).totalCents(500));
        System.out.println("Loyalty: " + new Checkout(new LoyaltyPricing()).totalCents(500));
    }
}
