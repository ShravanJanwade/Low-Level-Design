package httprouter.routing;

import httprouter.middleware.Middleware;
import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * Sends each request to the most specific route for its method and path, kept in a trie of path
 * segments. Exact segments beat :parameters, and :parameters beat a final * wildcard.
 */
public final class Router {
    private final RouteNode root = new RouteNode();

    /** Registers a handler for one method and pattern, such as GET /users/:id or GET /files/*. */
    public void add(Method method, String pattern, Handler handler) {
        Objects.requireNonNull(method, "method");
        Objects.requireNonNull(handler, "handler");
        List<String> segments = segments(pattern);
        int last = segments.size() - 1;
        for (int i = 0; i < last; i++) {
            if (segments.get(i).equals(RouteNode.WILDCARD)) {
                throw new IllegalArgumentException("* must be the last segment of " + pattern);
            }
        }
        RouteNode node = root;
        for (String segment : segments) {
            node = node.child(segment);
        }
        node.setHandler(method, handler, pattern);
    }

    /** Part 3: adds middleware that runs around every request; the first one added runs first. */
    public void use(Middleware middleware) {
        throw new UnsupportedOperationException("Part 3: remember the middleware, in the order it is added");
    }

    /** The handler's response, 404 when no route matches the path, or 405 when none takes this method. */
    public Response handle(Request request) {
        Objects.requireNonNull(request, "request");
        List<String> segments = segments(request.path());
        Map<String, String> params = new HashMap<>();
        Optional<RouteNode> node = root.match(segments, 0, candidate -> candidate.handles(request.method()), params);
        if (node.isPresent()) {
            return node.get().handler(request.method()).orElseThrow().handle(request.withParams(params));
        }
        boolean pathMatches = root.match(segments, 0, RouteNode::hasHandlers, new HashMap<>()).isPresent();
        return pathMatches ? Response.methodNotAllowed() : Response.notFound();
    }

    /** The segments of a path, with empty ones dropped, so "/users/" and "/users" are the same. */
    private static List<String> segments(String path) {
        Objects.requireNonNull(path, "path");
        if (!path.startsWith("/")) {
            throw new IllegalArgumentException("A path starts with /, not " + path);
        }
        return Arrays.stream(path.split("/")).filter(segment -> !segment.isEmpty()).toList();
    }
}
