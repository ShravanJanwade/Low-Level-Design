package dailygrind.rewards;

/** Three customers at the till, then a card created with bad data. */
public class Main {
    public static void main(String[] args) {
        RewardsService rewards = new RewardsService();
        rewards.register(new StampCard("C-42", 7));
        rewards.register(new StampCard("C-43", 12));
        Till till = new Till(rewards);

        System.out.println(till.redeem("C-43"));
        System.out.println(till.redeem("C-42"));
        System.out.println(till.redeem("C-99"));

        try {
            new StampCard("C-44", -3);
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected at once: " + e.getMessage());
        }
    }
}
