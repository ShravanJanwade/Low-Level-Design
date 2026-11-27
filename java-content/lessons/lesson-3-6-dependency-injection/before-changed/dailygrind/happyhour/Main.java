package dailygrind.happyhour;

/** Rings up a latte. The time and price on the receipt come from the system clock, so only the item is printed. */
public class Main {
    public static void main(String[] args) {
        Till till = new Till();
        String receipt = till.ring("latte", 450);
        System.out.println("Item on the receipt: " + receipt.split(" ")[1]);
    }
}
