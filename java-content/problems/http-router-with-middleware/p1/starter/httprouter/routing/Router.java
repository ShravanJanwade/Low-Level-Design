package httprouter.routing;

import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;

/** Sends each request to the handler registered for its method and path, kept in a trie of path segments. */
public final class Router {

    /** Registers a handler for one method and path, such as GET /users. */
    public void add(Method method, String path, Handler handler) {
        throw new UnsupportedOperationException("Part 1: store the handler under each segment of the path");
    }

    /** The handler's response, 404 when no route has this path, or 405 when none takes this method. */
    public Response handle(Request request) {
        throw new UnsupportedOperationException("Part 1: walk the segments and call the handler for the method");
    }
}
