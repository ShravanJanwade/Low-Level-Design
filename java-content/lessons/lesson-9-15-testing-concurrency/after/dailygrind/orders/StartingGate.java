package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;

/** Test support: runs one task on several threads that all start at the same moment. */
final class StartingGate {
    private StartingGate() {}

    static void race(int threads, Runnable task) throws InterruptedException {
        CountDownLatch gate = new CountDownLatch(1);
        List<Thread> runners = new ArrayList<>();
        for (int i = 0; i < threads; i++) {
            Thread runner =
                    new Thread(
                            () -> {
                                try {
                                    gate.await();
                                } catch (InterruptedException e) {
                                    return;
                                }
                                task.run();
                            });
            runner.start();
            runners.add(runner);
        }
        gate.countDown();
        for (Thread runner : runners) {
            runner.join();
        }
    }
}
