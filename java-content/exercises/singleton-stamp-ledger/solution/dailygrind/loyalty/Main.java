package dailygrind.loyalty;

/** Two tills stamp loyalty cards on the shared ledger, one after the other. */
public class Main {
    public static void main(String[] args) {
        StampLedger.getInstance().addStamp("Ana");
        StampLedger.getInstance().addStamp("Ben");
        StampLedger.getInstance().addStamp("Ana");
        System.out.println("Ana: " + StampLedger.getInstance().stamps("Ana") + " stamps");
        System.out.println("Ben: " + StampLedger.getInstance().stamps("Ben") + " stamp");
        System.out.println("One ledger: " + (StampLedger.getInstance() == StampLedger.getInstance()));
    }
}
