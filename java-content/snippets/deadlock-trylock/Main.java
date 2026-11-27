import java.util.concurrent.locks.ReentrantLock;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ReentrantLock anasCard = new ReentrantLock();
        anasCard.lock();
        System.out.println("locked once");
        System.out.println(anasCard.tryLock());

        Thread ben = new Thread(() -> System.out.println(anasCard.tryLock()));
        ben.start();
        ben.join();

        anasCard.unlock();
        System.out.println(anasCard.isLocked());
        anasCard.unlock();
        System.out.println(anasCard.isLocked());
    }
}
