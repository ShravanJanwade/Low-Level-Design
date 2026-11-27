package qasite.service;

import java.time.Clock;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import qasite.exception.NotAllowedException;
import qasite.exception.PostNotFoundException;
import qasite.exception.UserNotFoundException;
import qasite.model.Answer;
import qasite.model.Post;
import qasite.model.Question;
import qasite.model.QuestionSummary;
import qasite.model.SortOrder;
import qasite.model.Tags;
import qasite.model.User;
import qasite.model.VoteType;
import qasite.strategy.ReputationPolicy;

/** The site: users ask questions, answer them, vote on both and earn reputation from what others think. */
public final class QaSite {
    private static final int MAX_TAGS = 5;
    private static final int STARTING_REPUTATION = 1;

    private final ReputationPolicy policy;
    private final Clock clock;
    private final Map<String, User> users = new HashMap<>();
    private final Map<String, Question> questions = new LinkedHashMap<>();
    private final Map<String, Answer> answers = new HashMap<>();

    public QaSite(ReputationPolicy policy, Clock clock) {
        this.policy = Objects.requireNonNull(policy, "policy");
        this.clock = Objects.requireNonNull(clock, "clock");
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

    /** Part 3: the question's answers, best first: the accepted one, then by score, the oldest first among ties. */
    public List<String> answersByVotes(String questionId) {
        throw new UnsupportedOperationException("Part 3: rank the answers, accepted first, then by score");
    }

    /** Part 3: the questions that carry every given tag (every question for none), in the order chosen. */
    public List<QuestionSummary> search(Set<String> tags, SortOrder order) {
        throw new UnsupportedOperationException("Part 3: find the questions with every tag and sort them");
    }

    /** The asker marks one answer to their question as accepted, replacing any earlier choice. */
    public void accept(String userId, String answerId) {
        user(userId);
        Answer answer = answers.get(Objects.requireNonNull(answerId, "answerId"));
        if (answer == null) {
            throw new PostNotFoundException(answerId);
        }
        Question question = answer.question();
        if (!question.authorId().equals(userId)) {
            throw new NotAllowedException(userId + " did not ask " + question.id() + ", so cannot accept an answer to it");
        }
        question.accept(answer);
    }

    public Optional<String> acceptedAnswer(String questionId) {
        return question(questionId).acceptedAnswer().map(Answer::id);
    }

    /** Starts at 1, adds the policy's points for every event on the user's posts, and never drops below 1. */
    public int reputation(String userId) {
        user(userId);
        int earned = Stream.concat(questions.values().stream(), answers.values().stream())
                .filter(post -> post.authorId().equals(userId))
                .flatMap(post -> post.reputationEvents().stream())
                .mapToInt(policy::points)
                .sum();
        return Math.max(STARTING_REPUTATION, STARTING_REPUTATION + earned);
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
