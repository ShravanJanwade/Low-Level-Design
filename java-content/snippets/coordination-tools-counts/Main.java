import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch ready = new CountDownLatch(2);
        ready.countDown();
        System.out.println(ready.getCount());
        System.out.println(ready.await(10, TimeUnit.MILLISECONDS));
        ready.countDown();
        ready.countDown();
        System.out.println(ready.getCount());
        System.out.println(ready.await(10, TimeUnit.MILLISECONDS));

        Semaphore slots = new Semaphore(0);
        slots.release(2);
        System.out.println(slots.tryAcquire(3));
        System.out.println(slots.availablePermits());
    }
}
