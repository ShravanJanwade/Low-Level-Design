package qasite.service;

import java.time.Clock;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import qasite.exception.PostNotFoundException;
import qasite.exception.UserNotFoundException;
import qasite.model.Answer;
import qasite.model.Post;
import qasite.model.Question;
import qasite.model.QuestionSummary;
import qasite.model.Tags;
import qasite.model.User;
import qasite.model.VoteType;
import qasite.strategy.ReputationPolicy;

/** The site: users ask questions, answer them and vote on both. */
public final class QaSite {
    private static final int MAX_TAGS = 5;

    private final Clock clock;
    private final Map<String, User> users = new HashMap<>();
    private final Map<String, Question> questions = new LinkedHashMap<>();
    private final Map<String, Answer> answers = new HashMap<>();

    public QaSite(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Part 2: a site that scores reputation with the given policy. */
    public QaSite(ReputationPolicy policy, Clock clock) {
        throw new UnsupportedOperationException("Part 2: keep the reputation policy and the clock");
    }

    /** Part 2: the asker marks one answer to their question as accepted, replacing any earlier choice. */
    public void accept(String userId, String answerId) {
        throw new UnsupportedOperationException("Part 2: let the asker accept one answer");
    }

    /** Part 2: the id of the question's accepted answer, if it has one. */
    public Optional<String> acceptedAnswer(String questionId) {
        throw new UnsupportedOperationException("Part 2: the accepted answer's id, or empty");
    }

    /** Part 2: starts at 1, adds the policy's points for every event on the user's posts, and never drops below 1. */
    public int reputation(String userId) {
        throw new UnsupportedOperationException("Part 2: add up the points the user's posts have earned");
    }

    /** Adds a user and returns their id: "U1", then "U2" and so on. */
    public String addUser(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("A user needs a name");
        }
        String id = "U" + (users.size() + 1);
        users.put(id, new User(id, name));
        return id;
    }

    /** Posts a question with one to five tags and returns its id: "Q1", then "Q2" and so on. */
    public String ask(String userId, String title, String body, Set<String> tags) {
        user(userId);
        Set<String> cleanTags = Tags.normalize(tags);
        if (cleanTags.isEmpty() || cleanTags.size() > MAX_TAGS) {
            throw new IllegalArgumentException("A question needs 1 to " + MAX_TAGS + " tags, got " + cleanTags.size());
        }
        String id = "Q" + (questions.size() + 1);
        questions.put(id, new Question(id, userId, title, body, cleanTags, clock.instant()));
        return id;
    }

    /** Posts an answer to a question and returns its id: "A1", then "A2" and so on. */
    public String answer(String userId, String questionId, String body) {
        user(userId);
        Question question = question(questionId);
        String id = "A" + (answers.size() + 1);
        Answer answer = new Answer(id, userId, question, body, clock.instant());
        question.add(answer);
        answers.put(id, answer);
        return id;
    }

    /** Casts the user's vote on a question or an answer. */
    public void vote(String userId, String postId, VoteType type) {
        user(userId);
        post(postId).vote(userId, type);
    }

    public int score(String postId) {
        return post(postId).score();
    }

    public QuestionSummary summary(String questionId) {
        return question(questionId).summary();
    }

    /** The question's answers, oldest first. */
    public List<String> answers(String questionId) {
        return question(questionId).answers().stream().map(Answer::id).toList();
    }

    private User user(String userId) {
        User user = users.get(Objects.requireNonNull(userId, "userId"));
        if (user == null) {
            throw new UserNotFoundException(userId);
        }
        return user;
    }

    private Question question(String questionId) {
        Question question = questions.get(Objects.requireNonNull(questionId, "questionId"));
        if (question == null) {
            throw new PostNotFoundException(questionId);
        }
        return question;
    }

    private Post post(String postId) {
        Objects.requireNonNull(postId, "postId");
        Post post = questions.containsKey(postId) ? questions.get(postId) : answers.get(postId);
        if (post == null) {
            throw new PostNotFoundException(postId);
        }
        return post;
    }
}
