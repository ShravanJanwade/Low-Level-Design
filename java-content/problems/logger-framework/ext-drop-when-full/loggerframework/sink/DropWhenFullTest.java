package loggerframework.sink;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Dropping lines when the queue is full")
class DropWhenFullTest {

    @Test
    @DisplayName("a write to a full queue returns at once, and the line is counted as dropped")
    void dropsWhenFull() throws InterruptedException {
        CountDownLatch gate = new CountDownLatch(1);
        CountDownLatch firstLine = new CountDownLatch(1);
        List<String> written = new CopyOnWriteArrayList<>();
        Sink slow = line -> {
            firstLine.countDown();
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            written.add(line);
        };
        Thread[] writer = new Thread[1];
        AsyncSink sink = new AsyncSink(slow, 2, task -> writer[0] = new Thread(task, "log-writer"));
        try {
            sink.write("one");
            assertTrue(firstLine.await(5, TimeUnit.SECONDS));
            sink.write("two");
            sink.write("three");

            sink.write("four");

            assertEquals(1, sink.dropped());
        } finally {
            gate.countDown();
            sink.close();
        }
        assertEquals(List.of("one", "two", "three"), written);
        assertFalse(writer[0].isAlive());
    }
}
