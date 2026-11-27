package dailygrind.board;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/** Rings a few drinks, then replays two sellers ringing a latte at the same moment. */
public class Main {
    public static void main(String[] args) {
        Map<String, Integer> orders = Collections.synchronizedMap(new HashMap<>());
        Till till = new Till(orders);
        OrderApp app = new OrderApp(orders);
        BaristaBoard board = new BaristaBoard(orders);

        till.ring("latte");
        app.order("latte");
        app.order("mocha");
        System.out.println("Board: " + board.render());

        // The till and the app ring a latte at the same moment, replayed here step by step:
        int tillSaw = orders.getOrDefault("latte", 0); // the till reads 2
        int appSaw = orders.getOrDefault("latte", 0); // the app reads 2 before the till writes
        orders.put("latte", tillSaw + 1);
        orders.put("latte", appSaw + 1);
        System.out.println("Two more lattes rung. Board: " + board.render());
    }
}
