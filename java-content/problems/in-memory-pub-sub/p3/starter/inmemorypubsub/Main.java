package inmemorypubsub;

import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.service.Broker;
import inmemorypubsub.service.Consumer;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

/** Runs parts 1 and 2: orders spread over three partitions, one subscriber, and a group that shares the work. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        Broker broker = new Broker(clock, new InMemoryOffsetStore(), new RoundRobinAssignor());
        broker.createTopic("orders", 3);
        System.out.println("Topic orders has 3 partitions; a key always maps to the same one");
        for (String customer : List.of("ana", "ben", "chen", "dev", "eve", "fay")) {
            publish(broker, clock, customer, "placed an order");
        }

        Consumer audit = broker.subscribe("audit", "orders");
        System.out.println("audit, a group of one, reads all " + audit.poll(10).size() + " messages");

        Consumer first = broker.join("billing", "worker-1", "orders");
        System.out.println("billing: worker-1 reads " + first.assignment());
        Consumer second = broker.join("billing", "worker-2", "orders");
        System.out.println("worker-2 joins billing: worker-1 reads " + first.assignment()
                + ", worker-2 reads " + second.assignment());
        print("worker-1", first.poll(10));
        print("worker-2", second.poll(10));

        first.leave();
        System.out.println("worker-1 leaves: worker-2 reads " + second.assignment());
        print("worker-2", second.poll(10));
        publish(broker, clock, "eve", "paid for her order");
        print("worker-2", second.poll(10));
    }

    private static void publish(Broker broker, ManualClock clock, String key, String value) {
        clock.advance(Duration.ofMinutes(1));
        Message message = broker.publish("orders", key, value);
        System.out.println("Published " + message);
    }

    private static void print(String reader, List<Message> batch) {
        System.out.println(reader + " polls " + batch.size() + ": " + batch);
    }
}
