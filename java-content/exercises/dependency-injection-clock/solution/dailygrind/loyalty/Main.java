package dailygrind.loyalty;

import java.time.Clock;

/** The composition root: picks the real database and clock, then Ana collects five stamps. */
public class Main {
    public static void main(String[] args) {
        StampRepository repository = new SqlStampRepository("jdbc:mysql://grind-db/loyalty");
        StampService stamps = new StampService(repository, Clock.systemUTC());

        for (int i = 1; i <= 5; i++) {
            stamps.addStamp("Ana");
        }
        System.out.println("Ana has " + stamps.liveStamps("Ana") + " live stamps");
        System.out.println("Free drink due: " + stamps.freeDrinkDue("Ana"));
    }
}
