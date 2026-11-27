package dailygrind.pickup;

/** The role the pickup counter needs: something that can tell customers their drink is ready. */
public interface Announcer {
    void announce(String message);
}
