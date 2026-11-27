package dailygrind.cards;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.lang.management.ThreadMXBean;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.BrokenBarrierException;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.TimeUnit;

/** Makes two transfers deadlock on purpose, then asks the JVM which threads are stuck. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Object anasCard = new Object();
        Object bensCard = new Object();
        CyclicBarrier bothHoldOne = new CyclicBarrier(2);
        List<Thread> transfers =
                List.of(
                        start("ana-to-ben", anasCard, bensCard, bothHoldOne),
                        start("ben-to-ana", bensCard, anasCard, bothHoldOne));

        ThreadMXBean jvm = ManagementFactory.getThreadMXBean();
        for (ThreadInfo info : deadlocked(jvm, transfers)) {
            System.out.println(
                    info.getThreadName()
                            + " is "
                            + info.getThreadState()
                            + ", waiting for a lock held by "
                            + info.getLockOwnerName());
        }
    }

    /** Locks one card, waits until the other thread holds a card too, then asks for the second. */
    private static Thread start(String name, Object first, Object second, CyclicBarrier bothHoldOne) {
        Thread thread =
                new Thread(
                        () -> {
                            synchronized (first) {
                                awaitQuietly(bothHoldOne);
                                synchronized (second) {
                                    System.out.println(name + " got both cards");
                                }
                            }
                        },
                        name);
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    /** Polls the JVM's deadlock detector until it reports every one of these threads. */
    private static List<ThreadInfo> deadlocked(ThreadMXBean jvm, List<Thread> threads)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (System.nanoTime() < deadline) {
            long[] ids = jvm.findDeadlockedThreads();
            List<ThreadInfo> ours = new ArrayList<>();
            for (ThreadInfo info : ids == null ? new ThreadInfo[0] : jvm.getThreadInfo(ids)) {
                if (info != null && threads.stream().anyMatch(t -> t.getId() == info.getThreadId())) {
                    ours.add(info);
                }
            }
            if (ours.size() == threads.size()) {
                ours.sort(Comparator.comparing(ThreadInfo::getThreadName));
                return ours;
            }
            Thread.sleep(1);
        }
        return List.of();
    }

    private static void awaitQuietly(CyclicBarrier barrier) {
        try {
            barrier.await();
        } catch (InterruptedException | BrokenBarrierException e) {
            Thread.currentThread().interrupt();
        }
    }
}
