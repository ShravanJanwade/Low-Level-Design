package dev.blueprintlld.runner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.blueprintlld.sandbox.Json;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The optional AI design review")
class ReviewTest {
  private static final String CHECKOUT = "package shop;\n\npublic class Checkout {\n    public int total;\n}\n";

  private static Map<String, Object> body(String mark, String path, String source) {
    Map<String, Object> rubric = new java.util.LinkedHashMap<>();
    rubric.put("area", "encapsulation");
    rubric.put("name", "Encapsulation");
    rubric.put("item", "No public mutable state.");
    if (mark != null) {
      rubric.put("mark", mark);
    }
    return Map.of(
        "title", "Checkout",
        "brief", "Total the cart.",
        "rubric", List.of(rubric),
        "files", List.of(Map.of("path", path, "source", source)));
  }

  private static String json(Map<String, Object> body) {
    return Json.write(body);
  }

  /** A stand-in for the model: returns the comments it is given, or waits on a latch first. */
  private static final class FakeReviewer implements Reviewer {
    private final List<Comment> comments;
    private final CountDownLatch entered = new CountDownLatch(1);
    private final CountDownLatch release;

    FakeReviewer(List<Comment> comments, CountDownLatch release) {
      this.comments = comments;
      this.release = release;
    }

    @Override
    public Result review(ReviewRequest request) {
      entered.countDown();
      try {
        if (release != null) {
          release.await(5, TimeUnit.SECONDS);
        }
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
      }
      return new Result("Keep the total private.", comments, "fake-model");
    }

    @Override
    public String model() {
      return "fake-model";
    }
  }

  @Test
  @DisplayName("refuses a review until every rubric item has the learner's own mark")
  void needsSelfReview() {
    RequestException e = assertThrows(RequestException.class, () -> ReviewRequest.parse(body(null, "shop/Checkout.java", CHECKOUT)));
    assertEquals(400, e.status());
    assertTrue(e.getMessage().startsWith("Mark every rubric item"));
  }

  @Test
  @DisplayName("refuses paths outside the package layout, and more source than a review takes")
  void limits() {
    RequestException path = assertThrows(RequestException.class, () -> ReviewRequest.parse(body("met", "../secret.java", CHECKOUT)));
    assertEquals(400, path.status());
    String huge = "x".repeat(ReviewRequest.MAX_SOURCE_BYTES + 1);
    RequestException size = assertThrows(RequestException.class, () -> ReviewRequest.parse(body("met", "shop/Checkout.java", huge)));
    assertEquals(413, size.status());
  }

  @Test
  @DisplayName("answers 404 with how to turn it on when the runner started without it")
  void offByDefault() {
    Http.Reply reply = new ReviewEndpoint(null).handle(json(body("met", "shop/Checkout.java", CHECKOUT)));
    assertEquals(404, reply.status());
    assertEquals("off", ((Map<?, ?>) reply.body()).get("status"));
  }

  @Test
  @DisplayName("returns the summary and each comment's area, file and line as JSON")
  void returnsComments() {
    Reviewer.Comment comment = new Reviewer.Comment("encapsulation", "shop/Checkout.java", 4, "Make total private.");
    Http.Reply reply = new ReviewEndpoint(new FakeReviewer(List.of(comment), null)).handle(json(body("partly", "shop/Checkout.java", CHECKOUT)));
    assertEquals(200, reply.status());
    Map<?, ?> result = (Map<?, ?>) reply.body();
    assertEquals("ok", result.get("status"));
    assertEquals("fake-model", result.get("model"));
    Map<?, ?> first = (Map<?, ?>) ((List<?>) result.get("comments")).get(0);
    assertEquals("shop/Checkout.java", first.get("file"));
    assertEquals(4, first.get("line"));
  }

  @Test
  @DisplayName("runs one review at a time, because each one spends API credit")
  void oneAtATime() throws Exception {
    CountDownLatch release = new CountDownLatch(1);
    FakeReviewer reviewer = new FakeReviewer(List.of(), release);
    ReviewEndpoint endpoint = new ReviewEndpoint(reviewer);
    String request = json(body("met", "shop/Checkout.java", CHECKOUT));
    List<Http.Reply> first = new ArrayList<>();
    Thread running = new Thread(() -> first.add(endpoint.handle(request)));
    running.setDaemon(true);
    running.start();
    assertTrue(reviewer.entered.await(5, TimeUnit.SECONDS), "the first review started");
    assertEquals(429, endpoint.handle(request).status());
    release.countDown();
    running.join(5_000);
    assertEquals(200, first.get(0).status());
  }

  @Test
  @DisplayName("shows the model every line of every file with its number, and the learner's marks")
  void promptNumbersLines() throws RequestException {
    String prompt = ClaudeReviewer.userMessage(ReviewRequest.parse(body("missed", "shop/Checkout.java", CHECKOUT)));
    assertTrue(prompt.contains("=== shop/Checkout.java ==="));
    assertTrue(prompt.contains("4 |     public int total;"));
    assertTrue(prompt.contains("- encapsulation | Encapsulation | No public mutable state. | missed"));
  }

  @Test
  @DisplayName("keeps only comments that point at an area, a file and a line the request has")
  void dropsInvalidComments() throws RequestException {
    ReviewRequest request = ReviewRequest.parse(body("met", "shop/Checkout.java", CHECKOUT));
    ClaudeReviewer.Output output = new ClaudeReviewer.Output();
    output.summary = " Fine overall. ";
    output.comments = List.of(
        comment("encapsulation", "shop/Checkout.java", 4, "Make total private."),
        comment("naming", "shop/Checkout.java", 4, "Not a rubric area of this request."),
        comment("encapsulation", "shop/Other.java", 1, "Not a file of this request."),
        comment("encapsulation", "shop/Checkout.java", 99, "Past the end of the file."));
    Reviewer.Result result = ClaudeReviewer.clean(output, request, "fake-model");
    assertEquals("Fine overall.", result.summary());
    assertEquals(1, result.comments().size());
    assertEquals(4, result.comments().get(0).line());
    assertFalse(result.comments().get(0).comment().isBlank());
  }

  private static ClaudeReviewer.OutputComment comment(String area, String file, int line, String text) {
    ClaudeReviewer.OutputComment c = new ClaudeReviewer.OutputComment();
    c.area = area;
    c.file = file;
    c.line = line;
    c.comment = text;
    return c;
  }
}
