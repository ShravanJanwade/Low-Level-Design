package dailygrind.catering;

import java.util.List;

/** Builds a meeting box that holds a pastry tray, then asks a product and two boxes the same questions. */
public class Main {
    public static void main(String[] args) {
        Product latte = new Product("latte", 450);
        Product mocha = new Product("mocha", 480);
        Product croissant = new Product("croissant", 325);
        Product muffin = new Product("muffin", 300);

        Box pastries = new Box("pastry tray", List.of(croissant, muffin));
        Box meeting = new Box("meeting box", List.of(latte, mocha, pastries));

        for (CateringItem item : List.of(latte, pastries, meeting)) {
            System.out.println(item.name() + " (" + item.itemCount() + "): " + item.priceCents() + " cents");
        }
    }
}
