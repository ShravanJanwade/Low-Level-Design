package dailygrind.loyalty;

import java.util.List;

/** Rings up five sales and looks up one customer's stamps. */
public class Main {
    public static void main(String[] args) {
        LoyaltyServer server = new LoyaltyServer();
        Till till = new Till(server);
        RewardsBoard board = new RewardsBoard(server);

        for (String customer : List.of("Maya", "Sam", "Maya", "Lee", "Maya")) {
            till.recordVisit(customer);
        }
        System.out.println("Maya has " + board.stampsFor("Maya") + " stamps");
        System.out.println("Connections opened: " + server.opened());
    }
}
