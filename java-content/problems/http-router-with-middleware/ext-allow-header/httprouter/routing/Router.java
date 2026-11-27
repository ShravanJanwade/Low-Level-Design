package httprouter.routing;

import httprouter.middleware.Chain;
import httprouter.middleware.Middleware;
import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * Sends each request through the middleware, in order, and then to the most specific route for its
 * method and path. Exact segments beat :parameters, and :parameters beat a final * wildcard.
 */
public final class Router {
    private final RouteNode root = new RouteNode();
    private final List<Middleware> middleware = new ArrayList<>();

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

    /** Adds middleware that runs around every request; the first one added runs first, outermost. */
    public void use(Middleware step) {
        middleware.add(Objects.requireNonNull(step, "middleware"));
    }

    /** Runs the request through every middleware, then the routes, and returns the response. */
    public Response handle(Request request) {
        Objects.requireNonNull(request, "request");
        return chainFrom(0).proceed(request);
    }

    /** The middleware from this index on, ending in the routes: each one's next is the rest of the chain. */
    private Chain chainFrom(int index) {
        if (index == middleware.size()) {
            return this::route;
        }
        Middleware current = middleware.get(index);
        return request -> current.handle(request, chainFrom(index + 1));
    }

    /** The handler's response, 404 when no route matches the path, or 405 with the methods that would work. */
    private Response route(Request request) {
        List<String> segments = segments(request.path());
        Map<String, String> params = new HashMap<>();
        Optional<RouteNode> node = root.match(segments, 0, candidate -> candidate.handles(request.method()), params);
        if (node.isPresent()) {
            return node.get().handler(request.method()).orElseThrow().handle(request.withParams(params));
        }
        List<String> allowed = Arrays.stream(Method.values())
                .filter(method -> root.match(segments, 0, candidate -> candidate.handles(method), new HashMap<>()).isPresent())
                .map(Method::name)
                .toList();
        return allowed.isEmpty()
                ? Response.notFound()
                : Response.methodNotAllowed().withHeader("Allow", String.join(", ", allowed));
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
