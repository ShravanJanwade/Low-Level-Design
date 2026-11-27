package httprouter.routing;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/** Sends each request to the handler registered for its method and path, kept in a trie of path segments. */
public final class Router {
    private final RouteNode root = new RouteNode();

    /** Registers a handler for one method and path, such as GET /users. */
    public void add(Method method, String path, Handler handler) {
        Objects.requireNonNull(method, "method");
        Objects.requireNonNull(handler, "handler");
        RouteNode node = root;
        for (String segment : segments(path)) {
            node = node.child(segment);
        }
        node.setHandler(method, handler, path);
    }

    /** The handler's response, 404 when no route has this path, or 405 when none takes this method. */
    public Response handle(Request request) {
        Objects.requireNonNull(request, "request");
        Optional<RouteNode> node = root.find(segments(request.path()));
        if (node.isEmpty() || !node.get().hasHandlers()) {
            return Response.notFound();
        }
        return node.get().handler(request.method())
                .map(handler -> handler.handle(request))
                .orElseGet(Response::methodNotAllowed);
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
