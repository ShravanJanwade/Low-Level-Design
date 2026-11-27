package movieticketbooking.strategy;

import java.time.Duration;
import java.util.Objects;
import java.util.Set;

/** Members keep a hold longer than everyone else, so they have more time to pay. */
public final class MemberHoldPolicy implements HoldPolicy {
    private final Set<String> members;
    private final Duration standard;
    private final Duration forMembers;

    public MemberHoldPolicy(Set<String> members, Duration standard, Duration forMembers) {
        this.members = Set.copyOf(Objects.requireNonNull(members, "members"));
        this.standard = Objects.requireNonNull(standard, "standard");
        this.forMembers = Objects.requireNonNull(forMembers, "forMembers");
        if (standard.isNegative() || standard.isZero() || forMembers.compareTo(standard) < 0) {
            throw new IllegalArgumentException("Holds last a positive time, and members never get less");
        }
    }

    @Override
    public Duration holdTime(String customer) {
        return members.contains(customer) ? forMembers : standard;
    }
}
