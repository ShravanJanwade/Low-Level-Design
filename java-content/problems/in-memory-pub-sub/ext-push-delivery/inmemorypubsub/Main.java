package inmemorypubsub;

import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.service.Broker;
import inmemorypubsub.service.Consumer;
import inmemorypubsub.service.PushDispatcher;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

/** Runs every part: keyed partitions, a group sharing the work, a replay, then producers and consumers at once. */
public final class Main {
    private static final int PRODUCERS = 4;
    private static final int EVENTS_EACH = 25;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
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
        Consumer second = broker.join("billing", "worker-2", "orders");
        System.out.println("billing: worker-1 reads " + first.assignment() + ", worker-2 reads " + second.assignment());
        print("worker-1", first.poll(10));
        print("worker-2", second.poll(10));
        first.leave();
        System.out.println("worker-1 leaves: worker-2 reads " + second.assignment());
        publish(broker, clock, "eve", "paid for her order");
        print("worker-2", second.poll(10));

        second.seek(2, 1);
        System.out.println("worker-2 seeks orders-2 back to offset 1");
        print("worker-2", second.poll(10));
        System.out.println("audit still reads orders-2 from offset " + audit.position(2));

        producersAndConsumersAtOnce(broker);

        PushDispatcher alerts = new PushDispatcher(broker.subscribe("alerts", "orders"));
        alerts.register(message -> System.out.println("  email: " + message.key() + " " + message.value()));
        alerts.register(message -> System.out.println("  sms: " + message.key() + " " + message.value()));
        System.out.println("alerts pushes the orders topic to two listeners:");
        System.out.println("alerts delivered " + alerts.deliverAvailable() + " messages to each listener");
    }

    /** Four producers publish while three consumers in two groups poll, all at the same time. */
    private static void producersAndConsumersAtOnce(Broker broker) throws InterruptedException, ExecutionException {
        broker.createTopic("events", 2);
        Consumer audit = broker.subscribe("audit", "events");
        Consumer first = broker.join("billing", "worker-1", "events");
        Consumer second = broker.join("billing", "worker-2", "events");
        CountDownLatch producersDone = new CountDownLatch(PRODUCERS);
        List<Callable<List<Message>>> jobs = new ArrayList<>();
        for (int p = 0; p < PRODUCERS; p++) {
            String key = "k" + p;
            jobs.add(() -> produce(broker, key, producersDone));
        }
        for (Consumer consumer : List.of(audit, first, second)) {
            jobs.add(() -> drain(consumer, producersDone));
        }
        ExecutorService pool = Executors.newFixedThreadPool(jobs.size());
        List<List<Message>> received = new ArrayList<>();
        try {
            for (Future<List<Message>> result : pool.invokeAll(jobs)) {
                received.add(result.get());
            }
        } finally {
            pool.shutdown();
            pool.awaitTermination(5, TimeUnit.SECONDS);
        }
        List<Message> billing = new ArrayList<>(received.get(PRODUCERS + 1));
        billing.addAll(received.get(PRODUCERS + 2));
        System.out.println(PRODUCERS + " producers sent " + PRODUCERS * EVENTS_EACH + " events while 3 consumers polled:");
        System.out.println("  audit got " + summary(received.get(PRODUCERS)));
        System.out.println("  billing got " + summary(billing) + " (worker-1 " + received.get(PRODUCERS + 1).size()
                + ", worker-2 " + received.get(PRODUCERS + 2).size() + ")");
    }

    private static List<Message> produce(Broker broker, String key, CountDownLatch done) {
        try {
            for (int n = 0; n < EVENTS_EACH; n++) {
                broker.publish("events", key, key + " #" + n);
            }
            return List.of();
        } finally {
            done.countDown();
        }
    }

    /** Polls until the producers have finished and nothing is left to read. */
    private static List<Message> drain(Consumer consumer, CountDownLatch producersDone) {
        List<Message> received = new ArrayList<>();
        while (true) {
            boolean finished = producersDone.getCount() == 0;
            List<Message> batch = consumer.poll(7);
            received.addAll(batch);
            if (batch.isEmpty() && finished) {
                return received;
            }
        }
    }

    /** How many messages arrived, whether any arrived twice, and whether each partition came in offset order. */
    private static String summary(List<Message> messages) {
        boolean unique = new HashSet<>(messages).size() == messages.size();
        boolean ordered = true;
        long[] last = {-1, -1};
        for (Message message : messages) {
            ordered &= message.offset() > last[message.partition()];
            last[message.partition()] = message.offset();
        }
        return messages.size() + ", " + (unique ? "none twice" : "some twice") + ", "
                + (ordered ? "each partition in offset order" : "out of order");
    }

    private static void publish(Broker broker, ManualClock clock, String key, String value) {
        clock.advance(Duration.ofMinutes(1));
        System.out.println("Published " + broker.publish("orders", key, value));
    }

    private static void print(String reader, List<Message> batch) {
        System.out.println(reader + " polls " + batch.size() + ": " + batch);
    }
}
