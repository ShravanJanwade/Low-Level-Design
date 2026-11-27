package dailygrind.rewards;

/** Something a loyalty member can spend stamps on. */
public abstract class Reward {
    public abstract int costInStamps();

    public abstract String describe();
}
