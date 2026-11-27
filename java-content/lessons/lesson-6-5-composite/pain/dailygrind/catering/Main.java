package dailygrind.catering;

import java.util.List;

/** Totals a catering order of two drinks and a pastry tray. */
public class Main {
    public static void main(String[] args) {
        Product latte = new Product("latte", 450);
        Product mocha = new Product("mocha", 480);
        Product croissant = new Product("croissant", 325);
        Product muffin = new Product("muffin", 300);

        Box pastries = new Box("pastry tray", List.of(croissant, muffin));
        CateringOrder order = new CateringOrder(List.of(latte, mocha), List.of(pastries));
        System.out.println("items: " + order.itemCount());
        System.out.println("total: " + order.totalCents() + " cents");
    }
}
