package dev.blueprintlld.runner;

import java.util.List;

/**
 * Reviews a learner's code against the shared rubric. {@link ClaudeReviewer} asks a model; tests
 * pass a fake, so the endpoint is checked without an API key or network.
 */
interface Reviewer {

  /** The comments on one request, or a {@link Failure} with what the learner should see. */
  Result review(ReviewRequest request) throws Failure;

  /** The model that writes the reviews, shown with each one. */
  String model();

  /**
   * A finished review: a short overall summary, and comments that each cite a rubric area and a line.
   *
   * @param servedBy the model that wrote it, which differs from {@link #model()} after a fallback
   */
  record Result(String summary, List<Comment> comments, String servedBy) {}

  /** One comment on one line of one file, under one rubric area. */
  record Comment(String area, String file, int line, String comment) {}

  /** A review that could not be written, with the HTTP status and the message to show. */
  final class Failure extends Exception {
    private static final long serialVersionUID = 1L;

    private final int status;

    Failure(int status, String message) {
      super(message);
      this.status = status;
    }

    Failure(int status, String message, Throwable cause) {
      super(message, cause);
      this.status = status;
    }

    int status() {
      return status;
    }
  }
}
