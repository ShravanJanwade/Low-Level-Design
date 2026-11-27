package qasite.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import qasite.ManualClock;
import qasite.exception.PostNotFoundException;
import qasite.model.QuestionSummary;
import qasite.model.SortOrder;
import qasite.model.VoteType;
import qasite.strategy.StandardReputation;

/** Three questions: Q1 [java], Q2 [java, streams] and Q3 [java, streams, lambda], ten minutes apart. */
@DisplayName("QaSite search, part 3, hidden cases")
class SearchHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final QaSite site = new QaSite(new StandardReputation(), clock);
    private String ana;
    private String ben;
    private String cy;
    private String q1;
    private String q2;
    private String q3;

    @BeforeEach
    void threeQuestions() {
        ana = site.addUser("Ana");
        ben = site.addUser("Ben");
        cy = site.addUser("Cy");
        q1 = ask(ana, "java");
        q2 = ask(ana, "java", "streams");
        q3 = ask(ben, "java", "streams", "lambda");
    }

    @Test
    @DisplayName("a tag no question carries finds nothing")
    void unknownTag() {
        assertEquals(List.of(), ids(site.search(Set.of("kotlin"), SortOrder.VOTES)));
        assertEquals(List.of(), ids(site.search(Set.of("java", "kotlin"), SortOrder.VOTES)));
    }

    @Test
    @DisplayName("a search follows votes cast after the questions were asked")
    void votesChangeTheOrder() {
        assertEquals(List.of("Q3", "Q2", "Q1"), ids(site.search(Set.of("java"), SortOrder.VOTES)));

        site.vote(ben, q1, VoteType.UP);
        site.vote(cy, q3, VoteType.DOWN);

        assertEquals(List.of("Q1", "Q2", "Q3"), ids(site.search(Set.of("java"), SortOrder.VOTES)));
    }

    @Test
    @DisplayName("questions asked at the same moment come newest first")
    void sameMomentNewestFirst() {
        String q4 = site.ask(cy, "Same time 1", "Body", Set.of("go"));
        String q5 = site.ask(cy, "Same time 2", "Body", Set.of("go"));

        assertEquals(List.of(q5, q4), ids(site.search(Set.of("go"), SortOrder.NEWEST)));
        assertEquals(List.of(q5, q4), ids(site.search(Set.of("go"), SortOrder.VOTES)));
    }

    @Test
    @DisplayName("a question that matches several tags appears once")
    void noDuplicates() {
        assertEquals(List.of("Q3", "Q2"), ids(site.search(Set.of("java", "streams"), SortOrder.NEWEST)));
        assertEquals(List.of("Q3"), ids(site.search(Set.of("lambda", "streams", "java"), SortOrder.NEWEST)));
    }

    @Test
    @DisplayName("search refuses a malformed tag and needs an order")
    void badSearches() {
        assertThrows(IllegalArgumentException.class, () -> site.search(Set.of("c#"), SortOrder.VOTES));
        assertThrows(NullPointerException.class, () -> site.search(Set.of("java"), null));
        assertThrows(NullPointerException.class, () -> site.search(null, SortOrder.VOTES));
    }

    @Test
    @DisplayName("with no accepted answer, answers rank by score and then oldest first")
    void answersWithoutAcceptance() {
        String first = site.answer(ben, q2, "Use map.");
        String second = site.answer(cy, q2, "Use flatMap.");
        String third = site.answer(ben, q2, "Collect to a list.");
        site.vote(ana, third, VoteType.UP);
        site.vote(ana, first, VoteType.DOWN);

        assertEquals(List.of(third, second, first), site.answersByVotes(q2));
    }

    @Test
    @DisplayName("a question with no answers has nothing to rank, and an unknown one throws")
    void emptyAndUnknown() {
        assertEquals(List.of(), site.answersByVotes(q1));
        assertThrows(PostNotFoundException.class, () -> site.answersByVotes("Q9"));
    }

    @Test
    @DisplayName("ranking answers by votes leaves the oldest-first list alone")
    void rankingDoesNotReorderAnswers() {
        String first = site.answer(ben, q2, "Use map.");
        String second = site.answer(cy, q2, "Use flatMap.");
        site.vote(ana, second, VoteType.UP);

        assertEquals(List.of(second, first), site.answersByVotes(q2));
        assertEquals(List.of(first, second), site.answers(q2));
    }

    private String ask(String userId, String... tags) {
        String id = site.ask(userId, "A question from " + userId, "Some details.", Set.of(tags));
        clock.advance(Duration.ofMinutes(10));
        return id;
    }

    private static List<String> ids(List<QuestionSummary> found) {
        return found.stream().map(QuestionSummary::id).toList();
    }
}
