package httprouter.middleware;

import httprouter.model.Request;
import httprouter.model.Response;

/**
 * Code that runs around every request, in the order it was added. It can change the request, call
 * next to run the rest of the chain, change the response, or answer at once without calling next.
 */
@FunctionalInterface
public interface Middleware {
    Response handle(Request request, Chain next);
}
