package featureflags;

import java.util.Objects;
import java.util.Set;

/** On only for the users named when the flag was made. */
public final class UserListRollout implements Rollout {
    private final Set<String> userIds;

    public UserListRollout(Set<String> userIds) {
        this.userIds = Set.copyOf(Objects.requireNonNull(userIds, "userIds"));
    }

    @Override
    public boolean includes(String userId) {
        return userIds.contains(userId);
    }
}
