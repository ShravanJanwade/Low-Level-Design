package ratelimiter;

/** Answers one client's request, such as an endpoint of a web service. */
@FunctionalInterface
public interface RequestHandler {
    String handle(String clientId, String request);
}
