package dailygrind.desk;

import java.util.List;

/** Prices an order and stamps a loyalty card, both through the one desk object. */
public class Main {
    public static void main(String[] args) {
        CafeDesk desk = new CafeDesk();
        desk.prices().put("latte", 450L);
        desk.prices().put("mocha", 500L);

        Till till = new Till(desk);
        System.out.println("total: " + till.totalCents(List.of("latte", "mocha")));

        desk.addStamp("Ana");
        System.out.println("free drink due for Ana: " + desk.freeDrinkDue("Ana"));
    }
}
