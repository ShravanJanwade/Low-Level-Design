package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import inmemorypubsub.ManualClock;
import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("PushDispatcher")
class PushDispatcherTest {
    private final Broker broker = new Broker(
            new ManualClock(Instant.parse("2026-03-02T09:00:00Z")), new InMemoryOffsetStore(), new RoundRobinAssignor());

    @Test
    @DisplayName("every listener receives each available message once, in order")
    void listenersGetEachMessage() {
        broker.createTopic("orders", 1);
        broker.publish("orders", "ana", "placed order 1");
        broker.publish("orders", "ana", "paid order 1");
        PushDispatcher dispatcher = new PushDispatcher(broker.subscribe("alerts", "orders"));
        List<String> email = new ArrayList<>();
        List<String> sms = new ArrayList<>();
        dispatcher.register(message -> email.add(message.value()));
        dispatcher.register(message -> sms.add(message.value()));

        int delivered = dispatcher.deliverAvailable();

        assertEquals(2, delivered);
        assertEquals(List.of("placed order 1", "paid order 1"), email);
        assertEquals(email, sms);
    }

    @Test
    @DisplayName("a message published later arrives on the next delivery, and only then")
    void laterMessagesComeNextTime() {
        broker.createTopic("orders", 1);
        PushDispatcher dispatcher = new PushDispatcher(broker.subscribe("alerts", "orders"));
        List<Message> seen = new ArrayList<>();
        dispatcher.register(seen::add);
        dispatcher.deliverAvailable();

        Message later = broker.publish("orders", "ben", "placed order 2");

        assertEquals(List.of(), seen);
        assertEquals(1, dispatcher.deliverAvailable());
        assertEquals(List.of(later), seen);
    }
}
