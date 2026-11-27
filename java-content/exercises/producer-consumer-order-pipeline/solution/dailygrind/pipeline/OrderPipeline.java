package dailygrind.pipeline;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.TimeUnit;

/** Passes app orders to a fixed team of worker threads through a bounded queue. */
public final class OrderPipeline {
    /** The poison pill. A worker that takes it stops; the handler never sees it. */
    private static final Order STOP = new Order(0, "stop");

    private final BlockingQueue<Order> queue;
    private final OrderHandler handler;
    private final List<Thread> workers = new ArrayList<>();
    private volatile boolean closed;

    private OrderPipeline(int capacity, int workerCount, OrderHandler handler) {
        if (capacity < 1 || workerCount < 1) {
            throw new IllegalArgumentException("capacity and workerCount must both be at least 1");
        }
        this.queue = new ArrayBlockingQueue<>(capacity);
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

    /** Hands an order to the workers, waiting while the queue is full. */
    public void submit(Order order) throws InterruptedException {
        checkOpen(order);
        queue.put(order);
    }

    /** Hands an order to the workers if a space frees up within the timeout. */
    public boolean trySubmit(Order order, long timeout, TimeUnit unit) throws InterruptedException {
        checkOpen(order);
        return queue.offer(order, timeout, unit);
    }

    /** Lets the workers finish every order already submitted, then waits for them to stop. */
    public synchronized void shutdown() throws InterruptedException {
        if (!closed) {
            closed = true;
            for (int i = 0; i < workers.size(); i++) {
                queue.put(STOP);
            }
        }
        for (Thread worker : workers) {
            worker.join();
        }
    }

    private void checkOpen(Order order) {
        Objects.requireNonNull(order, "order");
        if (closed) {
            throw new IllegalStateException("the pipeline is shut down");
        }
    }

    private void work() {
        try {
            while (true) {
                Order order = queue.take();
                if (order == STOP) {
                    return;
                }
                handler.handle(order);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
