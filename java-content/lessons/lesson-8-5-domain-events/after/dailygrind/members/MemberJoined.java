package dailygrind.members;

import java.util.Objects;

/** Published once a new member has been saved: the facts any listener may need. */
public record MemberJoined(String memberId, String name, String email) implements DomainEvent {
    public MemberJoined {
        Objects.requireNonNull(memberId, "memberId");
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(email, "email");
    }
}
