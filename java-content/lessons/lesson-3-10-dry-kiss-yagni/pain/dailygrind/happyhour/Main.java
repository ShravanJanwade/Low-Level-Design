package dailygrind.happyhour;

import java.time.LocalTime;
import java.util.List;

/** The banner, then a latte at 3:30 pm and one at exactly 3 pm, where the copies disagree. */
public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        Receipt receipt = new Receipt();
        System.out.println(new MenuBoard().banner(LocalTime.of(15, 30)));

        for (LocalTime time : List.of(LocalTime.of(15, 30), LocalTime.of(15, 0))) {
            String line = receipt.savingsLine(450, time);
            System.out.println(time + " paid " + checkout.priceCents(450, time) + ", receipt: "
                    + (line.isEmpty() ? "no savings line" : line));
        }
    }
}
