package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Json;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.Semaphore;

/**
 * POST /review, the optional AI design review. Off unless the runner starts with
 * {@code BLUEPRINT_AI_REVIEW=on}; one review runs at a time, since each one spends API credit.
 */
final class ReviewEndpoint {
  static final String OFF_MESSAGE = "The AI review is off. Start the runner with BLUEPRINT_AI_REVIEW=on and an "
      + "Anthropic API key in ANTHROPIC_API_KEY to turn it on.";

  private final Reviewer reviewer;
  private final Semaphore one = new Semaphore(1);

  /** {@code reviewer} is null when the review is off. */
  ReviewEndpoint(Reviewer reviewer) {
    this.reviewer = reviewer;
  }

  /** The reviewer the environment asks for: null unless BLUEPRINT_AI_REVIEW is on. */
  static Reviewer fromEnvironment() {
    String flag = System.getenv("BLUEPRINT_AI_REVIEW");
    if (flag == null || !Set.of("on", "true", "1", "yes").contains(flag.trim().toLowerCase(Locale.ROOT))) {
      return null;
    }
    String model = System.getenv("BLUEPRINT_AI_REVIEW_MODEL");
    return ClaudeReviewer.fromEnvironment(model == null || model.isBlank() ? ClaudeReviewer.DEFAULT_MODEL : model.trim());
  }

  boolean enabled() {
    return reviewer != null;
  }

  /** The review model for /health, or null when the review is off. */
  String model() {
    return reviewer == null ? null : reviewer.model();
  }

  /** Answers one request body. */
  Http.Reply handle(String body) {
    if (reviewer == null) {
      return Http.Reply.json(404, Map.of("status", "off", "error", OFF_MESSAGE));
    }
    ReviewRequest request;
    try {
      request = ReviewRequest.parse(Json.parse(body));
    } catch (RequestException e) {
      return Http.Reply.json(e.status(), Map.of("status", "rejected", "error", e.getMessage()));
    } catch (IllegalArgumentException e) {
      return Http.Reply.json(400, Map.of("status", "rejected", "error", "The request body is not valid JSON: " + e.getMessage()));
    }
    if (!one.tryAcquire()) {
      return Http.Reply.json(429, Map.of("status", "busy", "error", "A review is already running. Wait for it to finish, then try again."));
    }
    try {
      Reviewer.Result result = reviewer.review(request);
      List<Map<String, Object>> comments = result.comments().stream()
          .map(c -> {
            Map<String, Object> comment = new LinkedHashMap<>();
            comment.put("area", c.area());
            comment.put("file", c.file());
            comment.put("line", c.line());
            comment.put("comment", c.comment());
            return comment;
          })
          .toList();
      Map<String, Object> reply = new LinkedHashMap<>();
      reply.put("status", "ok");
      reply.put("summary", result.summary());
      reply.put("comments", comments);
      reply.put("model", result.servedBy());
      return Http.Reply.json(200, reply);
    } catch (Reviewer.Failure e) {
      return Http.Reply.json(e.status(), Map.of("status", "failed", "error", e.getMessage()));
    } finally {
      one.release();
    }
  }
}
