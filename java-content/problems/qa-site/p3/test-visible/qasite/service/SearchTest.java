package qasite.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import qasite.ManualClock;
import qasite.model.QuestionSummary;
import qasite.model.SortOrder;
import qasite.model.VoteType;
import qasite.strategy.StandardReputation;

/**
 * Four questions, ten minutes apart from 09:00: Q1 [java, collections] scores 2, Q2 [java,
 * concurrency] scores 3, Q3 [python] scores 0, and Q4 [java, concurrency, locks] scores 2.
 */
@DisplayName("QaSite search, part 3")
class SearchTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final QaSite site = new QaSite(new StandardReputation(), clock);
    private String ana;
    private String ben;
    private String cy;
    private String dee;
    private String q2;

    @BeforeEach
    void fourQuestions() {
        ana = site.addUser("Ana");
        ben = site.addUser("Ben");
        cy = site.addUser("Cy");
        dee = site.addUser("Dee");
        String q1 = ask(ana, "java", "collections");
        q2 = ask(ben, "java", "concurrency");
        ask(cy, "python");
        String q4 = ask(dee, "java", "concurrency", "locks");
        upVotes(q1, ben, cy);
        upVotes(q2, ana, cy, dee);
        upVotes(q4, ana, ben);
    }

    @Test
    @DisplayName("search finds the questions that carry every tag asked for")
    void everyTag() {
        assertEquals(List.of("Q4", "Q2"), ids(site.search(Set.of("java", "concurrency"), SortOrder.NEWEST)));
    }

    @Test
    @DisplayName("sorting by votes puts the highest score first, and the newest first among ties")
    void byVotes() {
        assertEquals(List.of("Q2", "Q4", "Q1"), ids(site.search(Set.of("java"), SortOrder.VOTES)));
    }

    @Test
    @DisplayName("sorting by newest puts the most recently asked question first")
    void byNewest() {
        assertEquals(List.of("Q4", "Q2", "Q1"), ids(site.search(Set.of("java"), SortOrder.NEWEST)));
    }

    @Test
    @DisplayName("a search with no tags finds every question")
    void noTags() {
        assertEquals(List.of("Q2", "Q4", "Q1", "Q3"), ids(site.search(Set.of(), SortOrder.VOTES)));
    }

    @Test
    @DisplayName("search tags are trimmed and matched in lower case")
    void tagsNormalized() {
        assertEquals(List.of("Q4", "Q2"), ids(site.search(Set.of(" JAVA ", "Concurrency"), SortOrder.NEWEST)));
    }

    @Test
    @DisplayName("each result shows the question's score and answer count as they are now")
    void resultsAreCurrent() {
        site.answer(cy, q2, "Take the locks in one fixed order.");

        QuestionSummary top = site.search(Set.of("concurrency"), SortOrder.VOTES).get(0);

        assertEquals("Q2", top.id());
        assertEquals(3, top.score());
        assertEquals(1, top.answerCount());
    }

    @Test
    @DisplayName("answers by votes put the accepted answer first, then the highest score, oldest first among ties")
    void answersRanked() {
        String first = site.answer(cy, q2, "Take the locks in one fixed order.");
        String second = site.answer(dee, q2, "Use tryLock with a timeout.");
        String third = site.answer(ana, q2, "Never hold two locks at once.");
        String fourth = site.answer(cy, q2, "Or use one lock for both.");
        upVotes(third, ben, cy);
        upVotes(fourth, ana);
        upVotes(first, dee);
        site.accept(ben, second);

        assertEquals(List.of(second, third, first, fourth), site.answersByVotes(q2));
    }

    private String ask(String userId, String... tags) {
        String id = site.ask(userId, "A question from " + userId, "Some details.", Set.of(tags));
        clock.advance(Duration.ofMinutes(10));
        return id;
    }

    private void upVotes(String postId, String... voters) {
        for (String voter : voters) {
            site.vote(voter, postId, VoteType.UP);
        }
    }

    private static List<String> ids(List<QuestionSummary> found) {
        return found.stream().map(QuestionSummary::id).toList();
    }
}
