package qasite.model;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import qasite.exception.AlreadyVotedException;
import qasite.exception.NotAllowedException;

/** Something users can vote on, a question or an answer. It keeps at most one vote per user. */
public abstract class Post {
    private final String id;
    private final String authorId;
    private final String body;
    private final Instant postedAt;
    private final Map<String, VoteType> votesByUser = new HashMap<>();

    protected Post(String id, String authorId, String body, Instant postedAt) {
        this.id = Objects.requireNonNull(id, "id");
        this.authorId = Objects.requireNonNull(authorId, "authorId");
        this.postedAt = Objects.requireNonNull(postedAt, "postedAt");
        if (body == null || body.isBlank()) {
            throw new IllegalArgumentException("A post needs some text");
        }
        this.body = body;
    }

    public String id() {
        return id;
    }

    public String authorId() {
        return authorId;
    }

    public String body() {
        return body;
    }

    public Instant postedAt() {
        return postedAt;
    }

    /** Records the user's vote. A different vote replaces the user's earlier one; the same vote is refused. */
    public void vote(String userId, VoteType type) {
        Objects.requireNonNull(type, "type");
        if (authorId.equals(userId)) {
            throw new NotAllowedException(userId + " cannot vote on their own post " + id);
        }
        if (votesByUser.get(userId) == type) {
            throw new AlreadyVotedException(userId, id);
        }
        votesByUser.put(userId, type);
    }

    /** Up votes minus down votes. */
    public int score() {
        return votesByUser.values().stream().mapToInt(VoteType::value).sum();
    }
}
