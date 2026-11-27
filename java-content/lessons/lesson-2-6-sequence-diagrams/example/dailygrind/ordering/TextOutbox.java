package dailygrind.ordering;

import java.util.ArrayDeque;
import java.util.Queue;

/** Texts customers. Messages wait in an outbox and go out later, so callers never wait for them. */
public final class TextOutbox {
    private final Queue<String> waiting = new ArrayDeque<>();

    public void orderPlaced(String customer, String drink) {
        waiting.add("Text to " + customer + ": your " + drink + " is being made");
    }

    public void deliverAll() {
        while (!waiting.isEmpty()) {
            System.out.println(waiting.poll());
        }
    }
}
