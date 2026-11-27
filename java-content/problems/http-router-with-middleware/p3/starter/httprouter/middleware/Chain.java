package httprouter.middleware;

import httprouter.model.Request;
import httprouter.model.Response;

/** The rest of the chain after one middleware: the middleware added after it, then the routes. */
@FunctionalInterface
public interface Chain {
    Response proceed(Request request);
}
