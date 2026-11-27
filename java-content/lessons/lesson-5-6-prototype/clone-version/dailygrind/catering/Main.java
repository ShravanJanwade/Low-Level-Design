package dailygrind.catering;

import java.util.List;

/** Clones the Team breakfast package and changes the clone. */
public class Main {
    public static void main(String[] args) {
        CateringOrder breakfast =
                new CateringOrder("Team breakfast", 10, List.of(new CateringLine("croissants", 10)));

        CateringOrder offsite = breakfast.clone();
        offsite.lines().get(0).setQuantity(30);

        System.out.println(offsite.summary());
        System.out.println(breakfast.summary());
    }
}
