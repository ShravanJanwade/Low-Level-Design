package inmemorypubsub;

import inmemorypubsub.model.Message;
import inmemorypubsub.service.Broker;
import inmemorypubsub.service.Consumer;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

/** Runs part 1: orders keyed by customer land in two partitions, and two subscribers read them at their own pace. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        Broker broker = new Broker(clock);
        broker.createTopic("orders", 2);
        System.out.println("Topic orders has 2 partitions; a key always maps to the same one");

        publish(broker, clock, "ana", "placed order 1");
        publish(broker, clock, "ben", "placed order 2");
        publish(broker, clock, "ana", "paid order 1");
        publish(broker, clock, "chen", "placed order 3");

        Consumer billing = broker.subscribe("billing", "orders");
        Consumer audit = broker.subscribe("audit", "orders");
        print("billing", billing.poll(2));
        print("billing", billing.poll(2));
        print("audit", audit.poll(10));
        System.out.println("billing reads next: orders-0 at " + billing.position(0) + ", orders-1 at " + billing.position(1));
        publish(broker, clock, "ben", "paid order 2");
        print("billing", billing.poll(10));
    }

    private static void publish(Broker broker, ManualClock clock, String key, String value) {
        clock.advance(Duration.ofMinutes(1));
        Message message = broker.publish("orders", key, value);
        System.out.println("Published " + message + " at " + message.timestamp());
    }

    private static void print(String reader, List<Message> batch) {
        System.out.println(reader + " polls " + batch.size() + ": " + batch);
    }
}
