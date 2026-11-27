package dailygrind.loyalty;

/** How many stamps a purchase earns, written so that any future reward scheme can plug in. */
public interface RewardRule {
    int stampsFor(int drinks);
}
