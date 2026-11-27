package dailygrind.members;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("NewsletterList")
class NewsletterListTest {
    @Test
    @DisplayName("adds each new member's email to the list")
    void addsEmail() {
        NewsletterList newsletter = new NewsletterList();

        newsletter.onMemberJoined(new MemberJoined("M1", "Maya", "maya@example.com"));

        assertEquals(List.of("maya@example.com"), newsletter.emails());
    }
}
