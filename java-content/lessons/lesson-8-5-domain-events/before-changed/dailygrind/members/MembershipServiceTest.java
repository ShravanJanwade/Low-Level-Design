package dailygrind.members;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MembershipService")
class MembershipServiceTest {
    private final WelcomeMailer mailer = new WelcomeMailer();
    private final RewardsWallet rewards = new RewardsWallet();
    private final NewsletterList newsletter = new NewsletterList();
    private final MembershipService members = new MembershipService(mailer, rewards, newsletter);

    @Test
    @DisplayName("a new member gets a welcome email")
    void welcomeEmail() {
        members.join("Maya", "maya@example.com");

        assertEquals(List.of("To maya@example.com: Welcome to Daily Grind, Maya."), mailer.sent());
    }

    @Test
    @DisplayName("a new member gets a free cookie")
    void freeCookie() {
        String maya = members.join("Maya", "maya@example.com");

        assertEquals(List.of("free cookie"), rewards.rewardsOf(maya));
    }

    @Test
    @DisplayName("a new member is added to the newsletter")
    void newsletter() {
        members.join("Maya", "maya@example.com");

        assertEquals(List.of("maya@example.com"), newsletter.emails());
    }

    @Test
    @DisplayName("an email can join only once")
    void duplicateEmail() {
        members.join("Maya", "maya@example.com");

        assertThrows(IllegalArgumentException.class, () -> members.join("Maya", "maya@example.com"));
    }
}
