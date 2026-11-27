package qasite.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import qasite.ManualClock;
import qasite.exception.PostNotFoundException;
import qasite.exception.UserNotFoundException;
import qasite.model.QuestionSummary;
import qasite.model.VoteType;
import qasite.strategy.StandardReputation;

@DisplayName("QaSite, parts 1 and 2, hidden cases")
class QaSiteHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final QaSite site = new QaSite(new StandardReputation(), clock);
    private String ana;
    private String ben;

    @BeforeEach
    void twoUsers() {
        ana = site.addUser("Ana");
        ben = site.addUser("Ben");
    }

    @Test
    @DisplayName("a question needs one to five tags, and a repeated tag counts once")
    void tagCount() {
        assertThrows(IllegalArgumentException.class, () -> site.ask(ana, "Title", "Body", Set.of()));
        assertThrows(IllegalArgumentException.class, () -> site.ask(ana, "Title", "Body", Set.of("a", "b", "c", "d", "e", "f")));
        String question = site.ask(ana, "Title", "Body", Set.of("java", "JAVA", "a", "b", "c"));

        assertEquals(Set.of("java", "a", "b", "c"), site.summary(question).tags());
    }

    @Test
    @DisplayName("a tag may hold only letters, digits and hyphens")
    void tagFormat() {
        assertThrows(IllegalArgumentException.class, () -> site.ask(ana, "Title", "Body", Set.of("java 17")));
        assertThrows(IllegalArgumentException.class, () -> site.ask(ana, "Title", "Body", Set.of("c#")));
        assertEquals(Set.of("spring-boot", "java17"), site.summary(site.ask(ana, "Title", "Body", Set.of("Spring-Boot", "java17"))).tags());
    }

    @Test
    @DisplayName("a question needs a title and a body, and an answer needs a body")
    void textRequired() {
        assertThrows(IllegalArgumentException.class, () -> site.ask(ana, " ", "Body", Set.of("java")));
        assertThrows(IllegalArgumentException.class, () -> site.ask(ana, "Title", "", Set.of("java")));
        String question = site.ask(ana, "Title", "Body", Set.of("java"));

        assertThrows(IllegalArgumentException.class, () -> site.answer(ben, question, " "));
        assertEquals(0, site.summary(question).answerCount());
    }

    @Test
    @DisplayName("refused posts use up no id")
    void refusedPostsUseNoId() {
        assertThrows(IllegalArgumentException.class, () -> site.ask(ana, " ", "Body", Set.of("java")));
        String question = site.ask(ana, "Title", "Body", Set.of("java"));
        assertThrows(IllegalArgumentException.class, () -> site.answer(ben, question, " "));

        assertEquals("Q1", question);
        assertEquals("A1", site.answer(ben, question, "An answer"));
    }

    @Test
    @DisplayName("unknown users and posts throw their own not-found exceptions")
    void notFound() {
        String question = site.ask(ana, "Title", "Body", Set.of("java"));

        assertThrows(UserNotFoundException.class, () -> site.ask("U9", "Title", "Body", Set.of("java")));
        assertThrows(UserNotFoundException.class, () -> site.answer("U9", question, "Body"));
        assertThrows(UserNotFoundException.class, () -> site.vote("U9", question, VoteType.UP));
        assertThrows(PostNotFoundException.class, () -> site.answer(ben, "Q9", "Body"));
        assertThrows(PostNotFoundException.class, () -> site.vote(ben, "A9", VoteType.UP));
        assertThrows(PostNotFoundException.class, () -> site.score("Q9"));
        assertThrows(PostNotFoundException.class, () -> site.summary("Q9"));
    }

    @Test
    @DisplayName("an answer cannot be answered, and its id is not a question id")
    void answerIsNotAQuestion() {
        String question = site.ask(ana, "Title", "Body", Set.of("java"));
        String answer = site.answer(ben, question, "An answer");

        assertThrows(PostNotFoundException.class, () -> site.answer(ana, answer, "A reply"));
        assertThrows(PostNotFoundException.class, () -> site.summary(answer));
    }

    @Test
    @DisplayName("a summary is a snapshot: later votes and answers do not change it")
    void summaryIsASnapshot() {
        String question = site.ask(ana, "Title", "Body", Set.of("java"));
        QuestionSummary before = site.summary(question);

        site.vote(ben, question, VoteType.UP);
        site.answer(ben, question, "An answer");

        assertEquals(0, before.score());
        assertEquals(0, before.answerCount());
        assertEquals(1, site.summary(question).score());
    }

    @Test
    @DisplayName("the summary records when the question was asked")
    void askedAtFromClock() {
        clock.advance(Duration.ofMinutes(42));

        String question = site.ask(ana, "Title", "Body", Set.of("java"));

        assertEquals(NINE_AM.plus(Duration.ofMinutes(42)), site.summary(question).askedAt());
    }

    @Test
    @DisplayName("votes on a question and on its answers are counted apart")
    void scoresAreSeparate() {
        String question = site.ask(ana, "Title", "Body", Set.of("java"));
        String answer = site.answer(ben, question, "An answer");

        site.vote(ben, question, VoteType.DOWN);
        site.vote(ana, answer, VoteType.UP);

        assertEquals(-1, site.score(question));
        assertEquals(1, site.score(answer));
    }

    @Test
    @DisplayName("a user needs a name, and the site needs a policy and a clock")
    void requiredArguments() {
        assertThrows(IllegalArgumentException.class, () -> site.addUser(" "));
        assertThrows(NullPointerException.class, () -> new QaSite(new StandardReputation(), null));
        assertEquals("U3", site.addUser("Cy"));
    }
}
