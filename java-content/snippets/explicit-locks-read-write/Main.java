import java.util.concurrent.locks.ReentrantReadWriteLock;

public class Main {
    public static void main(String[] args) {
        ReentrantReadWriteLock lock = new ReentrantReadWriteLock();

        lock.readLock().lock();
        lock.readLock().lock();
        System.out.println(lock.getReadLockCount());
        System.out.println(lock.writeLock().tryLock());

        lock.readLock().unlock();
        lock.readLock().unlock();
        System.out.println(lock.writeLock().tryLock());
        System.out.println(lock.readLock().tryLock());
        System.out.println(lock.isWriteLocked() + " " + lock.getReadLockCount());
    }
}
