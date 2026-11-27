package dailygrind.loyalty;

/** Stamps a few cards, then two tills stamp the same card 50,000 times each, at the same time. */
public class Main {
    private static final int STAMPS_PER_TILL = 50_000;

    public static void main(String[] args) throws InterruptedException {
        StampCounter<String> counter = new StampCounter<>();
        counter.stamp("Maya");
        counter.stamp("Maya");
        counter.stamp("Sam");
        System.out.println("Maya: " + counter.stamps("Maya") + ", Sam: " + counter.stamps("Sam"));

        Thread front = new Thread(() -> stampMany(counter, "Lee"));
        Thread patio = new Thread(() -> stampMany(counter, "Lee"));
        front.start();
        patio.start();
        front.join();
        patio.join();
        System.out.println(
                "Lee, after two tills stamped " + STAMPS_PER_TILL + " times each: " + counter.stamps("Lee"));
    }

    private static void stampMany(StampCounter<String> counter, String customer) {
        for (int i = 0; i < STAMPS_PER_TILL; i++) {
            counter.stamp(customer);
        }
    }
}
