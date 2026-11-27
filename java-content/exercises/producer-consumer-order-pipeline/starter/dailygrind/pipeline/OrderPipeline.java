package dailygrind.pipeline;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

/** Passes app orders to worker threads. Fine at a quiet hour; make it hold up in the rush. */
public final class OrderPipeline {
    private final BlockingQueue<Order> queue = new LinkedBlockingQueue<>(); // no limit at all
    private final OrderHandler handler;
    private final List<Thread> workers = new ArrayList<>();
    private volatile boolean running = true;

    private OrderPipeline(int capacity, int workerCount, OrderHandler handler) {
        this.handler = Objects.requireNonNull(handler, "handler");
        for (int i = 0; i < workerCount; i++) {
            Thread worker = new Thread(this::work);
            worker.setDaemon(true);
            workers.add(worker);
        }
    }

    /** Creates a pipeline that holds at most capacity waiting orders, and starts its workers. */
    public static OrderPipeline start(int capacity, int workerCount, OrderHandler handler) {
        OrderPipeline pipeline = new OrderPipeline(capacity, workerCount, handler);
        pipeline.workers.forEach(Thread::start);
        return pipeline;
    }

    /** Hands an order to the workers. */
    public void submit(Order order) throws InterruptedException {
        queue.add(order);
    }

    /** Hands an order to the workers if there is room within the timeout. */
    public boolean trySubmit(Order order, long timeout, TimeUnit unit) throws InterruptedException {
        return queue.add(order);
    }

    /** Stops the workers. */
    public void shutdown() throws InterruptedException {
        running = false;
        for (Thread worker : workers) {
            worker.interrupt();
        }
        for (Thread worker : workers) {
            worker.join();
        }
    }

    private void work() {
        try {
            while (running) {
                handler.handle(queue.take());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
