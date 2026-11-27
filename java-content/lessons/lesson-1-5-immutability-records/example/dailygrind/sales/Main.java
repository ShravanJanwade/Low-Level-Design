package dailygrind.sales;

import java.util.List;

/** Happy hour makes a new price; the morning's receipt keeps the old one. */
public class Main {
    public static void main(String[] args) {
        MenuItem latte = new MenuItem("Latte", 450);
        Receipt morning = new Receipt(List.of(latte));

        MenuItem happyHourLatte = latte.withPriceCents(360);
        Receipt afternoon = new Receipt(List.of(happyHourLatte));

        System.out.println("Morning: " + morning.totalCents());
        System.out.println("Afternoon: " + afternoon.totalCents());
        System.out.println(latte);
        System.out.println(latte.equals(new MenuItem("Latte", 450)));
        try {
            new MenuItem("Mocha", -50);
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
