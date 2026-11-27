package qasite.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import qasite.ManualClock;
import qasite.exception.AlreadyVotedException;
import qasite.exception.NotAllowedException;
import qasite.model.QuestionSummary;
import qasite.model.VoteType;
import qasite.strategy.StandardReputation;

@DisplayName("QaSite, parts 1 and 2")
class QaSiteTest {
    private final QaSite site = new QaSite(new StandardReputation(), new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));
    private String ana;
    private String ben;
    private String cy;

    @BeforeEach
    void threeUsers() {
        ana = site.addUser("Ana");
        ben = site.addUser("Ben");
        cy = site.addUser("Cy");
    }

    @Test
    @DisplayName("users, questions and answers get the ids U1, Q1 and A1 and so on")
    void ids() {
        String first = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of("java"));
        String second = site.ask(ben, "What is a record?", "Is it a class?", Set.of("java"));
        String answer = site.answer(cy, first, "Check equals and hashCode.");

        assertEquals(List.of("U1", "U2", "U3"), List.of(ana, ben, cy));
        assertEquals(List.of("Q1", "Q2", "A1"), List.of(first, second, answer));
    }

    @Test
    @DisplayName("a question keeps its title and its tags, trimmed and in lower case")
    void tagsAreNormalized() {
        String question = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of(" Java ", "HASHMAP"));

        QuestionSummary summary = site.summary(question);

        assertEquals("Why is my map empty?", summary.title());
        assertEquals(Set.of("java", "hashmap"), summary.tags());
        assertEquals(ana, summary.authorId());
    }

    @Test
    @DisplayName("answers are listed oldest first, and the summary counts them")
    void answersInOrder() {
        String question = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of("java"));
        String first = site.answer(ben, question, "Check equals and hashCode.");
        String second = site.answer(cy, question, "Did you mutate the key?");

        assertEquals(List.of(first, second), site.answers(question));
        assertEquals(2, site.summary(question).answerCount());
    }

    @Test
    @DisplayName("an up vote adds one to the score and a down vote takes one away")
    void votesMoveTheScore() {
        String question = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of("java"));
        String answer = site.answer(ben, question, "Check equals and hashCode.");

        site.vote(ben, question, VoteType.UP);
        site.vote(cy, question, VoteType.UP);
        site.vote(cy, answer, VoteType.DOWN);

        assertEquals(2, site.score(question));
        assertEquals(-1, site.score(answer));
        assertEquals(2, site.summary(question).score());
    }

    @Test
    @DisplayName("a user's second, different vote on a post replaces the first")
    void changedVoteReplaces() {
        String question = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of("java"));

        site.vote(ben, question, VoteType.UP);
        site.vote(ben, question, VoteType.DOWN);

        assertEquals(-1, site.score(question));
    }

    @Test
    @DisplayName("the same vote twice is refused with AlreadyVotedException and counts once")
    void sameVoteTwice() {
        String question = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of("java"));
        site.vote(ben, question, VoteType.UP);

        assertThrows(AlreadyVotedException.class, () -> site.vote(ben, question, VoteType.UP));
        assertEquals(1, site.score(question));
    }

    @Test
    @DisplayName("nobody may vote on their own question or answer")
    void noSelfVotes() {
        String question = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of("java"));
        String answer = site.answer(ben, question, "Check equals and hashCode.");

        assertThrows(NotAllowedException.class, () -> site.vote(ana, question, VoteType.UP));
        assertThrows(NotAllowedException.class, () -> site.vote(ben, answer, VoteType.UP));
        assertEquals(0, site.score(question));
        assertEquals(0, site.score(answer));
    }
}
