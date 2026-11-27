package eventbus.bus;

/** The handle subscribe returns. Cancelling it stops the deliveries; cancelling twice does nothing. */
public interface Subscription {
    void cancel();
}
