package qasite.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import qasite.ManualClock;
import qasite.exception.NotAllowedException;
import qasite.model.VoteType;
import qasite.strategy.StandardReputation;

/** Ana asks Q1, Ben answers it with A1 and Cy with A2; Dee only votes. */
@DisplayName("QaSite reputation, part 2")
class ReputationTest {
    private final QaSite site = new QaSite(new StandardReputation(), new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));
    private String ana;
    private String ben;
    private String cy;
    private String dee;
    private String question;
    private String bensAnswer;
    private String cysAnswer;

    @BeforeEach
    void oneQuestionTwoAnswers() {
        ana = site.addUser("Ana");
        ben = site.addUser("Ben");
        cy = site.addUser("Cy");
        dee = site.addUser("Dee");
        question = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of("java"));
        bensAnswer = site.answer(ben, question, "Check equals and hashCode.");
        cysAnswer = site.answer(cy, question, "Did you mutate the key?");
    }

    @Test
    @DisplayName("everyone starts with one point of reputation")
    void startsAtOne() {
        assertEquals(1, site.reputation(ana));
        assertEquals(1, site.reputation(dee));
    }

    @Test
    @DisplayName("an up vote earns the author 5 points on a question and 10 on an answer")
    void upVotes() {
        site.vote(dee, question, VoteType.UP);
        site.vote(dee, bensAnswer, VoteType.UP);

        assertEquals(6, site.reputation(ana));
        assertEquals(11, site.reputation(ben));
        assertEquals(1, site.reputation(dee), "voting earns the voter nothing");
    }

    @Test
    @DisplayName("a down vote costs the author 2 points, but reputation never drops below 1")
    void downVotes() {
        site.vote(dee, bensAnswer, VoteType.UP);
        site.vote(cy, bensAnswer, VoteType.DOWN);
        site.vote(dee, cysAnswer, VoteType.DOWN);

        assertEquals(9, site.reputation(ben));
        assertEquals(1, site.reputation(cy));
    }

    @Test
    @DisplayName("changing a vote changes the reputation it earned")
    void changedVote() {
        site.vote(dee, bensAnswer, VoteType.UP);
        site.vote(cy, bensAnswer, VoteType.UP);

        site.vote(cy, bensAnswer, VoteType.DOWN);

        assertEquals(9, site.reputation(ben));
    }

    @Test
    @DisplayName("the asker accepts an answer, which earns its author 15 points")
    void acceptEarns() {
        site.accept(ana, cysAnswer);

        assertEquals(Optional.of(cysAnswer), site.acceptedAnswer(question));
        assertEquals(16, site.reputation(cy));
        assertEquals(1, site.reputation(ana));
    }

    @Test
    @DisplayName("accepting another answer moves the acceptance and its points")
    void acceptAnother() {
        site.accept(ana, cysAnswer);

        site.accept(ana, bensAnswer);

        assertEquals(Optional.of(bensAnswer), site.acceptedAnswer(question));
        assertEquals(16, site.reputation(ben));
        assertEquals(1, site.reputation(cy));
    }

    @Test
    @DisplayName("only the user who asked may accept an answer")
    void onlyTheAsker() {
        assertThrows(NotAllowedException.class, () -> site.accept(ben, bensAnswer));
        assertEquals(Optional.empty(), site.acceptedAnswer(question));
        assertEquals(1, site.reputation(ben));
    }
}
