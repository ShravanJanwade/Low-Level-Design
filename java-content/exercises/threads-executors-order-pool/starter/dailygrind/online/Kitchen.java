package dailygrind.online;

/** Prepares one order and returns its ticket. Many threads may call it at once. */
public interface Kitchen {
    String prepare(Order order);
}
