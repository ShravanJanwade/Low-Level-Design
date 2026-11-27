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
import qasite.exception.PostNotFoundException;
import qasite.exception.UserNotFoundException;
import qasite.model.ReputationEvent;
import qasite.model.VoteType;
import qasite.strategy.ReputationPolicy;
import qasite.strategy.StandardReputation;

/** Ana asks Q1, Ben answers it with A1, and Ana answers her own question with A2. */
@DisplayName("QaSite reputation, part 2, hidden cases")
class ReputationHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final QaSite site = new QaSite(new StandardReputation(), clock);
    private String ana;
    private String ben;
    private String cy;
    private String question;
    private String bensAnswer;
    private String anasAnswer;

    @BeforeEach
    void setUp() {
        ana = site.addUser("Ana");
        ben = site.addUser("Ben");
        cy = site.addUser("Cy");
        question = site.ask(ana, "Why is my map empty?", "I put a key in and it is gone.", Set.of("java"));
        bensAnswer = site.answer(ben, question, "Check equals and hashCode.");
        anasAnswer = site.answer(ana, question, "Found it: I changed the key after putting it in.");
    }

    @Test
    @DisplayName("the standard rules give 5, 10, -2, -2 and 15 points")
    void standardTable() {
        ReputationPolicy rules = new StandardReputation();

        assertEquals(5, rules.points(ReputationEvent.QUESTION_UPVOTED));
        assertEquals(10, rules.points(ReputationEvent.ANSWER_UPVOTED));
        assertEquals(-2, rules.points(ReputationEvent.QUESTION_DOWNVOTED));
        assertEquals(-2, rules.points(ReputationEvent.ANSWER_DOWNVOTED));
        assertEquals(15, rules.points(ReputationEvent.ANSWER_ACCEPTED));
    }

    @Test
    @DisplayName("accepting your own answer is allowed but earns no points")
    void selfAcceptEarnsNothing() {
        site.accept(ana, anasAnswer);

        assertEquals(Optional.of(anasAnswer), site.acceptedAnswer(question));
        assertEquals(1, site.reputation(ana));
    }

    @Test
    @DisplayName("accepting the accepted answer again changes nothing")
    void acceptTwice() {
        site.accept(ana, bensAnswer);
        site.accept(ana, bensAnswer);

        assertEquals(16, site.reputation(ben));
    }

    @Test
    @DisplayName("the site scores reputation with whatever policy it is given")
    void customPolicy() {
        QaSite generous = new QaSite(event -> 100, clock);
        String asker = generous.addUser("Ana");
        String voter = generous.addUser("Ben");
        String asked = generous.ask(asker, "Title", "Body", Set.of("java"));

        generous.vote(voter, asked, VoteType.DOWN);

        assertEquals(101, generous.reputation(asker));
    }

    @Test
    @DisplayName("the floor applies to the total, so points earned later are not lost")
    void floorOnTheTotal() {
        site.vote(cy, bensAnswer, VoteType.DOWN);
        site.vote(ana, bensAnswer, VoteType.DOWN);
        assertEquals(1, site.reputation(ben));

        site.accept(ana, bensAnswer);

        assertEquals(12, site.reputation(ben));
    }

    @Test
    @DisplayName("votes on a user's questions and answers both count toward their reputation")
    void questionsAndAnswersBothCount() {
        site.vote(ben, question, VoteType.UP);
        site.vote(cy, anasAnswer, VoteType.UP);

        assertEquals(16, site.reputation(ana));
    }

    @Test
    @DisplayName("accept needs an answer id, and an unknown user has no reputation")
    void notFound() {
        assertThrows(PostNotFoundException.class, () -> site.accept(ana, question));
        assertThrows(PostNotFoundException.class, () -> site.accept(ana, "A9"));
        assertThrows(PostNotFoundException.class, () -> site.acceptedAnswer("Q9"));
        assertThrows(UserNotFoundException.class, () -> site.reputation("U9"));
        assertThrows(UserNotFoundException.class, () -> site.accept("U9", bensAnswer));
    }

    @Test
    @DisplayName("the site needs a reputation policy")
    void policyRequired() {
        assertThrows(NullPointerException.class, () -> new QaSite(null, clock));
    }
}
