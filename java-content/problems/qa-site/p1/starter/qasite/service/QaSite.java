package qasite.service;

import java.time.Clock;
import java.util.List;
import java.util.Set;
import qasite.model.QuestionSummary;
import qasite.model.VoteType;

/** The site: users ask questions, answer them and vote on both. */
public final class QaSite {

    public QaSite(Clock clock) {
        throw new UnsupportedOperationException("Part 1: keep the clock and start with no users or posts");
    }

    /** Adds a user and returns their id: "U1", then "U2" and so on. */
    public String addUser(String name) {
        throw new UnsupportedOperationException("Part 1: add the user and return their id");
    }

    /** Posts a question with one to five tags and returns its id: "Q1", then "Q2" and so on. */
    public String ask(String userId, String title, String body, Set<String> tags) {
        throw new UnsupportedOperationException("Part 1: post the question and return its id");
    }

    /** Posts an answer to a question and returns its id: "A1", then "A2" and so on. */
    public String answer(String userId, String questionId, String body) {
        throw new UnsupportedOperationException("Part 1: post the answer and return its id");
    }

    /** Casts the user's vote on a question or an answer. */
    public void vote(String userId, String postId, VoteType type) {
        throw new UnsupportedOperationException("Part 1: record the vote, at most one per user per post");
    }

    public int score(String postId) {
        throw new UnsupportedOperationException("Part 1: up votes minus down votes");
    }

    public QuestionSummary summary(String questionId) {
        throw new UnsupportedOperationException("Part 1: describe the question as it stands now");
    }

    /** The question's answers, oldest first. */
    public List<String> answers(String questionId) {
        throw new UnsupportedOperationException("Part 1: list the answer ids, oldest first");
    }
}
