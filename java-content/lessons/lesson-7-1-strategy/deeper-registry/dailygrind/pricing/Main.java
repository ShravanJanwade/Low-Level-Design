package dailygrind.pricing;

import java.util.Map;

/** Wires every promotion in one place, then looks rules up by code. */
public class Main {
    public static void main(String[] args) {
        PromotionRegistry promotions = new PromotionRegistry(Map.of(
                "HAPPY_HOUR", new HappyHourPricing(),
                "STUDENT", new StudentPricing()));

        PricingStrategy student = promotions.find("STUDENT").orElseThrow();
        System.out.println(new Checkout(student).totalCents(500));
        System.out.println(promotions.find("HAPY_HOUR").isPresent()); // a typo is caught, not charged
    }
}
