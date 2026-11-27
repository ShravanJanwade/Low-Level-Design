package dailygrind.rewards;

/** Something a loyalty member can spend stamps on. */
public interface Reward {
    int costInStamps();

    String describe();
}
