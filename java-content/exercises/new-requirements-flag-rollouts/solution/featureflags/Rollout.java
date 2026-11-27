package featureflags;

/** Decides which users a flag is on for. Each way of choosing users is one implementation. */
public interface Rollout {
    boolean includes(String userId);
}
