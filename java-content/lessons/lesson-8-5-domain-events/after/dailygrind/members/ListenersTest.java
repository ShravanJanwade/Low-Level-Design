package dailygrind.members;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MemberJoined listeners")
class ListenersTest {
    private final MemberJoined maya = new MemberJoined("M1", "Maya", "maya@example.com");

    @Test
    @DisplayName("the mailer welcomes each new member by email")
    void mailer() {
        WelcomeMailer mailer = new WelcomeMailer();

        mailer.onMemberJoined(maya);

        assertEquals(List.of("To maya@example.com: Welcome to Daily Grind, Maya."), mailer.sent());
    }

    @Test
    @DisplayName("the wallet gives each new member a free cookie")
    void wallet() {
        RewardsWallet rewards = new RewardsWallet();

        rewards.onMemberJoined(maya);

        assertEquals(List.of("free cookie"), rewards.rewardsOf("M1"));
    }
}
