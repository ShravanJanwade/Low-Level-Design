package dailygrind.ordering;

/** Puts a drink on the baristas' queue. */
public interface Kitchen {
    void queue(String drink, String customer);
}
