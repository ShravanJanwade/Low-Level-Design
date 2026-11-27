package dailygrind.rewards;

/** Prints two rewards. Build the house catalog here once withHouseRewards is static. */
public class Main {
    public static void main(String[] args) {
        System.out.println(new FreeDrink("latte").describe());
        System.out.println(new SizeUpgrade("mocha").describe());
    }
}
