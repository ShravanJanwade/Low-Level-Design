package featureflags;

/** On for a share of users: a user is in when the hash of their ID, from 0 to 99, is below the percentage. */
public final class PercentageRollout implements Rollout {
    private static final int BUCKETS = 100;

    private final int percent;

    public PercentageRollout(int percent) {
        if (percent < 0 || percent > BUCKETS) {
            throw new IllegalArgumentException("percent must be from 0 to 100: " + percent);
        }
        this.percent = percent;
    }

    @Override
    public boolean includes(String userId) {
        return Math.floorMod(userId.hashCode(), BUCKETS) < percent;
    }
}
