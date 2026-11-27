import java.util.concurrent.Semaphore;

public class Main {
    public static void main(String[] args) {
        Semaphore permits = new Semaphore(2);

        System.out.println(permits.tryAcquire());
        System.out.println(permits.tryAcquire());
        System.out.println(permits.tryAcquire());

        permits.release();
        System.out.println(permits.availablePermits());

        permits.release();
        permits.release();
        System.out.println(permits.availablePermits());
    }
}
