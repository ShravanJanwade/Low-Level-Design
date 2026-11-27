package dailygrind.rewards;

/** A member collects stamps over two visits, then redeems a free drink. */
public class Main {
    public static void main(String[] args) {
        RewardsDesk desk = new RewardsDesk();
        desk.join("C-42");
        desk.stamp("C-42", 7);
        System.out.println("Stamps until a free drink: " + desk.stampsUntilFreeDrink("C-42"));
        desk.stamp("C-42", 4);
        System.out.println("Free drink due: " + desk.freeDrinkDue("C-42"));
        desk.redeem("C-42");
        System.out.println("Stamps left: " + desk.stampsOf("C-42"));
    }
}
