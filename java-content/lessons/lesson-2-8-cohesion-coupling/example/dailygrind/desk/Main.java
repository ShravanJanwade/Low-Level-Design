package dailygrind.desk;

import java.util.List;

/** The same two jobs, now done by two focused classes that never meet. */
public class Main {
    public static void main(String[] args) {
        Menu menu = new Menu();
        menu.add("latte", 450);
        menu.add("mocha", 500);
        Till till = new Till(menu);
        System.out.println("total: " + till.totalCents(List.of("latte", "mocha")));

        StampBook stamps = new StampBook();
        for (int visit = 1; visit <= 10; visit++) {
            stamps.addStamp("Ana");
        }
        System.out.println("free drink due for Ana: " + stamps.freeDrinkDue("Ana"));
    }
}
