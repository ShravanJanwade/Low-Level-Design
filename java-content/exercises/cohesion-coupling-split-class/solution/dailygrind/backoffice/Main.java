package dailygrind.backoffice;

/** One morning in the back office: milk comes in and goes out, and the tips get shared. */
public class Main {
    public static void main(String[] args) {
        Inventory inventory = new Inventory();
        inventory.restock("milk", 12);
        inventory.use("milk", 5);
        System.out.println("milk left: " + inventory.stockOf("milk"));

        TipJar tips = new TipJar();
        tips.addTip(250);
        tips.addTip(125);
        System.out.println("tips: " + tips.totalCents() + ", shares: " + tips.split(2));
    }
}
