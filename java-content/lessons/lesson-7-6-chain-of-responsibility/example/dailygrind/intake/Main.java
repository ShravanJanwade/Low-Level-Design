package dailygrind.intake;

import java.util.Collections;
import java.util.List;
import java.util.Set;

/** Sends a few orders through each channel's chain. */
public class Main {
    public static void main(String[] args) {
        Set<String> soldOut = Set.of("croissant");
        OrderHandler mobile = IntakeChains.mobile(soldOut);
        System.out.println(mobile.handle(new Order(12, List.of("latte", "muffin"))));
        System.out.println(mobile.handle(new Order(13, List.of("latte", "croissant"))));
        System.out.println(mobile.handle(new Order(14, Collections.nCopies(8, "espresso"))));
        OrderHandler catering = IntakeChains.catering(soldOut);
        System.out.println(catering.handle(new Order(15, Collections.nCopies(8, "espresso"))));
    }
}
