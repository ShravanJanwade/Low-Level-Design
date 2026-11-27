package dailygrind.pipeline;

/** Makes one order. The pipeline calls it on one of its worker threads. */
@FunctionalInterface
public interface OrderHandler {
    void handle(Order order);
}
