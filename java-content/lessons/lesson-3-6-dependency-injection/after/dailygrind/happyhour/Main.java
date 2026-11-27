package dailygrind.happyhour;

import java.time.Clock;

/** The composition root: the one place that picks the clock and wires the till. */
public class Main {
    public static void main(String[] args) {
        Clock clock = Clock.systemDefaultZone();
        Till till = new Till(new BreakfastMenu(clock), new HappyHour(clock), new ReceiptPrinter(clock));
        String receipt = till.ring("latte", 450);
        System.out.println("Item on the receipt: " + receipt.split(" ")[1]);
    }
}
