package dailygrind.happyhour;

import java.time.LocalTime;
import java.util.List;

/** The banner, then lattes at 3:30 pm, at exactly 3 pm and at 5 pm: every class agrees. */
public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        Receipt receipt = new Receipt();
        System.out.println(new MenuBoard().banner(LocalTime.of(15, 30)));

        for (LocalTime time : List.of(LocalTime.of(15, 30), LocalTime.of(15, 0), LocalTime.of(17, 0))) {
            String line = receipt.savingsLine(450, time);
            System.out.println(time + " paid " + checkout.priceCents(450, time) + ", receipt: "
                    + (line.isEmpty() ? "no savings line" : line));
        }
    }
}
