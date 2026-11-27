package dailygrind.backoffice;

/** One morning in the back office: milk comes in and goes out, and the tips get shared. */
public class Main {
    public static void main(String[] args) {
        CafeManager manager = new CafeManager();
        manager.restock("milk", 12);
        manager.use("milk", 5);
        System.out.println("milk left: " + manager.stockOf("milk"));

        manager.addTip(250);
        manager.addTip(125);
        System.out.println("tips: " + manager.tipsCents() + ", shares: " + manager.splitTips(2));
    }
}
