package dailygrind.loyalty;

/** Leases and returns two pooled connections, then runs a hundred sales on them. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        LoyaltyServer server = new LoyaltyServer();
        ConnectionPool pool = new ConnectionPool(2, server::connect);
        System.out.println("Opened at start: " + server.opened());

        LoyaltyConnection first = pool.lease();
        LoyaltyConnection second = pool.lease();
        System.out.println("Free after two leases: " + pool.available());
        System.out.println("A third till gets one right now: " + pool.tryLease().isPresent());

        pool.giveBack(first);
        LoyaltyConnection again = pool.lease();
        System.out.println("Reused connection #" + again.id() + ": " + (again == first));
        pool.giveBack(again);
        pool.giveBack(second);

        Till till = new Till(pool);
        for (int sale = 0; sale < 100; sale++) {
            till.recordVisit("Maya");
        }
        int stamps = server.stamps("Maya");
        System.out.println("Maya has " + stamps + " stamps; opened " + server.opened() + " connections");
    }
}
