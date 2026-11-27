package dailygrind.members;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MembershipService")
class MembershipServiceTest {
    private final List<DomainEvent> published = new ArrayList<>();
    private final EventBus bus = new EventBus(MembershipServiceTest::rethrow);
    private final MembershipService members = new MembershipService(bus);

    MembershipServiceTest() {
        bus.subscribe(MemberJoined.class, published::add);
    }

    private static void rethrow(DomainEvent event, RuntimeException e) {
        throw e;
    }

    @Test
    @DisplayName("joining publishes MemberJoined with the new member's details")
    void publishesMemberJoined() {
        String maya = members.join("Maya", "maya@example.com");

        assertEquals(List.of(new MemberJoined(maya, "Maya", "maya@example.com")), published);
    }

    @Test
    @DisplayName("a rejected sign-up publishes nothing")
    void duplicatePublishesNothing() {
        members.join("Maya", "maya@example.com");
        published.clear();

        assertThrows(IllegalArgumentException.class, () -> members.join("Maya", "maya@example.com"));
        assertEquals(List.of(), published);
    }
}
