package eventbus;

import eventbus.bus.EventBus;
import eventbus.bus.Subscription;
import eventbus.events.OrderEvent;
import eventbus.events.OrderPlaced;
import eventbus.events.PaymentFailed;

/** Runs part 1: three subscribers hear about orders, each one only about the events it asked for. */
public final class Main {
    public static void main(String[] args) {
        EventBus bus = new EventBus();
        bus.subscribe("inventory", OrderPlaced.class,
                placed -> System.out.println("inventory reserves stock for " + placed.orderId()));
        bus.subscribe("mailer", OrderEvent.class,
                event -> System.out.println("mailer writes about " + event.getClass().getSimpleName() + " " + event.orderId()));
        Subscription audit = bus.subscribe("audit", Object.class, event -> System.out.println("audit records " + event));

        bus.publish(new OrderPlaced("A-17", 1250));
        bus.publish(new PaymentFailed("A-17", "card declined"));
        audit.cancel();
        bus.publish(new OrderPlaced("A-18", 990));
        bus.publish("a note nobody subscribed to");
        System.out.println("After audit cancelled, the note reached nobody, and publish was still fine");
    }
}
