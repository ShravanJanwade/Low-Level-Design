package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Future;

/** Takes online orders and hands each one to a pool of baristas as a task. */
public final class OrderDesk {
    private final Kitchen kitchen;
    private final ExecutorService baristas;

    public OrderDesk(Kitchen kitchen, ExecutorService baristas) {
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
        this.baristas = Objects.requireNonNull(baristas, "baristas");
    }

    /** Submits every order to the pool, then waits for the tickets, in order. */
    public List<String> prepareAll(List<Order> orders)
            throws InterruptedException, ExecutionException {
        List<Future<String>> tickets = new ArrayList<>();
        for (Order order : orders) {
            tickets.add(baristas.submit(() -> kitchen.prepare(order)));
        }
        List<String> ready = new ArrayList<>();
        for (Future<String> ticket : tickets) {
            ready.add(ticket.get());
        }
        return ready;
    }
}
