package dailygrind.rewards;

/** Builds the house catalog, adds a reward, and prints the cheapest one. */
public class Main {
    public static void main(String[] args) {
        RewardCatalog<DrinkReward> catalog = RewardCatalog.withHouseRewards();
        catalog.add(new FreeDrink("mocha"));
        DrinkReward cheapest = catalog.cheapest().orElseThrow();
        System.out.println("Cheapest reward: " + cheapest.describe());
        System.out.println("Catalog limit: " + RewardCatalog.MAX_REWARDS + " rewards");
    }
}
