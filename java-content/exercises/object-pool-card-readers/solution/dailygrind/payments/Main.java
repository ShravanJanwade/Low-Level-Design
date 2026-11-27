package dailygrind.payments;

import java.util.List;
import java.util.concurrent.TimeUnit;

/** Three tills take the café's three readers; a fourth has to wait. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        ReaderPool pool =
                new ReaderPool(List.of(new CardReader(1), new CardReader(2), new CardReader(3)));

        CardReader first = pool.lease();
        CardReader second = pool.lease();
        CardReader third = pool.lease();
        System.out.println("Leased: " + first + ", " + second + ", " + third);
        boolean fourth = pool.tryLease(10, TimeUnit.MILLISECONDS).isPresent();
        System.out.println("A fourth till gets one within 10 ms: " + fourth);

        pool.giveBack(first);
        System.out.println("Free after one comes back: " + pool.available());
        System.out.println("The fourth till now gets: " + pool.lease());
    }
}
