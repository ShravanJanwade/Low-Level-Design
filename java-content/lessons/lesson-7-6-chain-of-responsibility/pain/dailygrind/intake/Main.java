package dailygrind.intake;

import java.util.Collections;
import java.util.List;
import java.util.Set;

/** Sends a few orders through each channel's checks. */
public class Main {
    public static void main(String[] args) {
        Set<String> soldOut = Set.of("croissant");
        MobileIntake mobile = new MobileIntake(soldOut);
        System.out.println(mobile.accept(new Order(12, List.of("latte", "muffin"))));
        System.out.println(mobile.accept(new Order(13, List.of("latte", "croissant"))));
        System.out.println(mobile.accept(new Order(14, Collections.nCopies(8, "espresso"))));
        CateringIntake catering = new CateringIntake(soldOut);
        System.out.println(catering.accept(new Order(15, Collections.nCopies(8, "espresso"))));
    }
}
