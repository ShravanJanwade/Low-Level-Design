package dailygrind.channels;

/** One way to order. Everything that differs from channel to channel lives behind this interface. */
public interface OrderChannel {
    /** The fee this channel adds for the given number of drinks, in cents. */
    long feeCents(int drinks);

    /** What the barista serves the drinks in. */
    String packaging();
}
