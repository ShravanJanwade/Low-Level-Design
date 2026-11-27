package dailygrind.orders;

import java.util.Collections;
import java.util.List;

/** Four orders reach the desk: one good, one unpaid, one far too big, and one after closing. */
public class Main {
    public static void main(String[] args) {
        Shop shop = new Shop(true);
        OrderDesk desk = new OrderDesk(shop);
        System.out.println(desk.place(new Order("Ana", List.of("latte", "scone"), 900, 900)));
        System.out.println(desk.place(new Order("Ben", List.of("mocha"), 500, 200)));
        System.out.println(desk.place(new Order("Cy", Collections.nCopies(20, "espresso"), 6_000, 6_000)));
        shop.close();
        System.out.println(desk.place(new Order("Dee", List.of("tea"), 300, 300)));
    }
}
