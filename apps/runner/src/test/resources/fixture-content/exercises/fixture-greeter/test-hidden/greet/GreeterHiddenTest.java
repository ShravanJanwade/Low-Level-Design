package greet;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

class GreeterHiddenTest {
  @Test
  @Tag("concurrency")
  @DisplayName("counts every greeting when four threads greet at once")
  void countsConcurrently() throws Exception {
    Greeter greeter = new Greeter();
    ExecutorService pool = Executors.newFixedThreadPool(4);
    CountDownLatch start = new CountDownLatch(1);
    for (int t = 0; t < 4; t++) {
      pool.submit(() -> {
        start.await();
        for (int i = 0; i < 500; i++) {
          greeter.greet("x");
        }
        return null;
      });
    }
    start.countDown();
    pool.shutdown();
    pool.awaitTermination(5, TimeUnit.SECONDS);
    assertEquals(2000, greeter.count());
  }
}
